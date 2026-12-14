
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import render, redirect, get_object_or_404

from jobs.models import Job
from .forms import ApplicationForm
from .models import Application


@login_required
def apply_for_job(request, job_id):

    if request.user.role != 'job_seeker':
        return redirect('home')

    job = get_object_or_404(
        Job,
        id=job_id,
        is_active=True
    )

    if Application.objects.filter(
        job=job,
        applicant=request.user
    ).exists():
        messages.info(request, 'You have already applied for this job.')
        return redirect('job_detail', job_id=job.id)

    if request.method == 'POST':
        form = ApplicationForm(request.POST, request.FILES)

        if form.is_valid():
            application = form.save(commit=False)
            application.job = job
            application.applicant = request.user
            application.save()

            messages.success(request, 'Application submitted successfully!')
            return redirect('job_list')

    else:
        form = ApplicationForm()

    return render(request, 'applications/apply.html', {
        'form': form,
        'job': job
    })


@login_required
def my_applications(request):

    if request.user.role != 'job_seeker':
        return redirect('home')

    applications = Application.objects.filter(
        applicant=request.user
    ).select_related('job').order_by('-applied_at')

    return render(request, 'applications/my_applications.html', {
        'applications': applications
    })



@login_required
def recruiter_applications(request):

    if request.user.role != 'recruiter':
        return redirect('home')

    applications = Application.objects.filter(
        job__recruiter=request.user
    ).select_related(
        'job', 'applicant'
    ).order_by('-applied_at')

    return render(
        request,
        'applications/recruiter_applications.html',
        {
            'applications': applications,
            'status_choices': Application.STATUS_CHOICES
        }
    )



@login_required
def update_application_status(request, application_id):

    if request.user.role != 'recruiter':
        return redirect('home')

    application = get_object_or_404(
        Application,
        id=application_id,
        job__recruiter=request.user
    )

    if request.method == 'POST':

        new_status = request.POST.get('status')

        valid_statuses = [
            choice[0]
            for choice in Application.STATUS_CHOICES
        ]

        if new_status in valid_statuses:
            application.status = new_status
            application.save(update_fields=['status'])

            messages.success(
                request,
                'Application status updated successfully!'
            )
        else:
            messages.error(request, 'Invalid application status.')

    return redirect('recruiter_applications')
