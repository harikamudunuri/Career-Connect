
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required

from .forms import RegistrationForm
from jobs.models import Job
from applications.models import Application


def register(request):
    if request.method == 'POST':
        form = RegistrationForm(request.POST)

        if form.is_valid():
            form.save()
            return redirect('login')
    else:
        form = RegistrationForm()

    return render(request, 'accounts/register.html', {'form': form})


def home(request):
    if request.user.is_authenticated:
        if request.user.role == 'job_seeker':
            return redirect('job_seeker_dashboard')

        return redirect('recruiter_dashboard')

    return render(request, 'index.html')


@login_required
def job_seeker_dashboard(request):
    if request.user.role != 'job_seeker':
        return redirect('home')

    applications = Application.objects.filter(
        applicant=request.user
    )

    context = {
        'total_applications': applications.count(),
        'pending_applications': applications.filter(status='pending').count(),
        'shortlisted_applications': applications.filter(status='shortlisted').count(),
        'accepted_applications': applications.filter(status='accepted').count(),
    }

    return render(
        request,
        'accounts/job_seeker_dashboard.html',
        context
    )


@login_required
def recruiter_dashboard(request):
    if request.user.role != 'recruiter':
        return redirect('home')

    recruiter_jobs = Job.objects.filter(recruiter=request.user)

    recruiter_applications = Application.objects.filter(
        job__recruiter=request.user
    )

    context = {
        'total_jobs': recruiter_jobs.count(),
        'active_jobs': recruiter_jobs.filter(is_active=True).count(),
        'total_applicants': recruiter_applications.count(),
        'pending_applications': recruiter_applications.filter(status='pending').count(),
    }

    return render(
        request,
        'accounts/recruiter_dashboard.html',
        context
    )
