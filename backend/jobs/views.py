
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404
from django.db import models

from .forms import JobForm
from .models import Job
from django.core.paginator import Paginator

@login_required
def create_job(request):

    if request.user.role != 'recruiter':
        return redirect('home')

    if request.method == 'POST':
        form = JobForm(request.POST)

        if form.is_valid():
            job = form.save(commit=False)
            job.recruiter = request.user
            job.save()
            return redirect('my_posted_jobs')

    else:
        form = JobForm()

    return render(request, 'jobs/create_job.html', {'form': form})



def job_list(request):
    jobs = Job.objects.filter(is_active=True)

    search_query = request.GET.get('search', '').strip()
    company_query = request.GET.get('company', '').strip()
    location_query = request.GET.get('location', '').strip()
    job_role = request.GET.get('role', '').strip()
    selected_job_type = request.GET.get('job_type', '')
    sort_by = request.GET.get('sort', 'newest')

    if search_query:
        jobs = jobs.filter(
            models.Q(title__icontains=search_query) |
            models.Q(company__icontains=search_query) |
            models.Q(location__icontains=search_query)
        )

    if company_query:
        jobs = jobs.filter(company__icontains=company_query)

    if location_query:
        jobs = jobs.filter(location__icontains=location_query)

    if job_role:
        jobs = jobs.filter(title__icontains=job_role)

    if selected_job_type:
        jobs = jobs.filter(job_type=selected_job_type)

    if sort_by == 'oldest':
        jobs = jobs.order_by('created_at')
    else:
        sort_by = 'newest'
        jobs = jobs.order_by('-created_at')

    paginator = Paginator(jobs, 5)
    page_obj = paginator.get_page(request.GET.get('page'))

    return render(
        request,
        'jobs/job_list.html',
        {
            'jobs': page_obj,
            'page_obj': page_obj,
            'search_query': search_query,
            'company_query': company_query,
            'location_query': location_query,
            'job_role': job_role,
            'selected_job_type': selected_job_type,
            'job_type_choices': Job.JOB_TYPE_CHOICES,
            'sort_by': sort_by,
        }
    )


def job_detail(request, job_id):

    job = get_object_or_404(
        Job,
        id=job_id,
        is_active=True
    )

    return render(request, 'jobs/job_detail.html', {'job': job})


@login_required

@login_required
def my_posted_jobs(request):

    if request.user.role != 'recruiter':
        return redirect('home')

    jobs = Job.objects.filter(
        recruiter=request.user
    ).annotate(
        applicant_count=models.Count('applications')
    ).order_by('-created_at')

    return render(
        request,
        'jobs/my_posted_jobs.html',
        {'jobs': jobs}
    )

@login_required
def deactivate_job(request, job_id):

    if request.user.role != 'recruiter':
        return redirect('home')

    job = get_object_or_404(
        Job,
        id=job_id,
        recruiter=request.user
    )

    if request.method == 'POST':
        job.is_active = False
        job.save()

    return redirect('my_posted_jobs')


@login_required
def reactivate_job(request, job_id):

    if request.user.role != 'recruiter':
        return redirect('home')

    job = get_object_or_404(
        Job,
        id=job_id,
        recruiter=request.user
    )

    if request.method == 'POST':
        job.is_active = True
        job.save()

    return redirect('my_posted_jobs')

@login_required
def edit_job(request, job_id):

    if request.user.role != 'recruiter':
        return redirect('home')

    job = get_object_or_404(
        Job,
        id=job_id,
        recruiter=request.user
    )

    if request.method == 'POST':
        form = JobForm(request.POST, instance=job)

        if form.is_valid():
            form.save()
            return redirect('my_posted_jobs')

    else:
        form = JobForm(instance=job)

    return render(
        request,
        'jobs/edit_job.html',
        {
            'form': form,
            'job': job
        }
    )
