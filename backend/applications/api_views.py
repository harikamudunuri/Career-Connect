
from django.http import JsonResponse
from django.views.decorators.http import require_GET, require_POST

from jobs.models import Job
from .models import Application


@require_POST
def apply_for_job_api(request, job_id):

    if not request.user.is_authenticated:
        return JsonResponse(
            {"message": "Please log in before applying."},
            status=401
        )

    if request.user.role != "job_seeker":
        return JsonResponse(
            {"message": "Only job seekers can apply."},
            status=403
        )

    job = Job.objects.filter(
        id=job_id,
        is_active=True
    ).first()

    if not job:
        return JsonResponse(
            {"message": "Job not found or unavailable."},
            status=404
        )

    existing_application = Application.objects.filter(
        job=job,
        applicant=request.user
    ).exists()

    if existing_application:
        return JsonResponse(
            {"message": "You have already applied for this job."},
            status=400
        )

    Application.objects.create(
        job=job,
        applicant=request.user
    )

    return JsonResponse({
        "success": True,
        "message": "Application submitted successfully."
    }, status=201)


@require_GET
def my_applications_api(request):

    if not request.user.is_authenticated:
        return JsonResponse(
            {"message": "Please log in."},
            status=401
        )

    if request.user.role != "job_seeker":
        return JsonResponse(
            {"message": "Job seeker access required."},
            status=403
        )

    applications = (
        Application.objects
        .filter(applicant=request.user)
        .select_related("job")
        .order_by("-applied_at")
    )

    results = []

    for application in applications:
        results.append({
            "id": application.id,
            "title": application.job.title,
            "company": application.job.company,
            "status": application.get_status_display(),
            "applied_at": application.applied_at.strftime("%d %b %Y")
        })

    return JsonResponse({
        "success": True,
        "applications": results
    })
