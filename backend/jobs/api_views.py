
import json
from django.http import JsonResponse
from django.db.models import Q
from django.views.decorators.http import require_GET, require_POST
from .models import Job


def read_json(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def job_data(job):
    return {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "salary": job.salary,
        "type": job.get_job_type_display(),
        "job_type": job.job_type,
        "description": job.description,
        "is_active": job.is_active,
        "created_at": job.created_at.isoformat(),
    }


@require_GET
def jobs_api(request):
    jobs = Job.objects.filter(is_active=True)

    search = request.GET.get("search", "").strip()
    location = request.GET.get("location", "").strip()
    job_type = request.GET.get("job_type", "").strip()
    sort = request.GET.get("sort", "newest")

    if search:
        jobs = jobs.filter(
            Q(title__icontains=search) |
            Q(company__icontains=search) |
            Q(location__icontains=search)
        )

    if location:
        jobs = jobs.filter(location__icontains=location)

    if job_type:
        jobs = jobs.filter(job_type=job_type)

    if sort == "oldest":
        jobs = jobs.order_by("created_at")
    else:
        jobs = jobs.order_by("-created_at")

    results = [job_data(job) for job in jobs]

    return JsonResponse({
        "success": True,
        "count": len(results),
        "jobs": results,
    })


@require_GET
def my_jobs_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"message": "Please log in."}, status=401)

    if request.user.role != "recruiter":
        return JsonResponse({"message": "Recruiter access required."}, status=403)

    jobs = Job.objects.filter(recruiter=request.user).order_by("-created_at")

    return JsonResponse({
        "success": True,
        "jobs": [job_data(job) for job in jobs],
    })


@require_POST
def create_job_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"message": "Please log in."}, status=401)

    if request.user.role != "recruiter":
        return JsonResponse({"message": "Only recruiters can post jobs."}, status=403)

    data = read_json(request)
    if data is None:
        return JsonResponse({"message": "Invalid request data."}, status=400)

    title = str(data.get("title", "")).strip()
    company = str(data.get("company", "")).strip()
    location = str(data.get("location", "")).strip()
    salary = str(data.get("salary", "")).strip()
    job_type = str(data.get("job_type", "")).strip()
    description = str(data.get("description", "")).strip()

    if not all([title, company, location, salary, job_type, description]):
        return JsonResponse({"message": "Please complete all job fields."}, status=400)

    valid_types = [choice[0] for choice in Job.JOB_TYPE_CHOICES]
    if job_type not in valid_types:
        return JsonResponse({"message": "Please select a valid job type."}, status=400)

    job = Job.objects.create(
        recruiter=request.user,
        title=title,
        company=company,
        location=location,
        salary=salary,
        job_type=job_type,
        description=description,
    )

    return JsonResponse({
        "success": True,
        "message": "Job posted successfully.",
        "job": job_data(job),
    }, status=201)


@require_POST
def toggle_job_api(request, job_id, active):
    if not request.user.is_authenticated:
        return JsonResponse({"message": "Please log in."}, status=401)

    if request.user.role != "recruiter":
        return JsonResponse({"message": "Recruiter access required."}, status=403)

    job = Job.objects.filter(id=job_id, recruiter=request.user).first()
    if job is None:
        return JsonResponse({"message": "Job not found."}, status=404)

    job.is_active = active
    job.save(update_fields=["is_active"])

    message = "Job activated." if active else "Job deactivated."
    return JsonResponse({"success": True, "message": message})
