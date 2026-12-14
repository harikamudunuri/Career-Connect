
from django.urls import path
from . import views


urlpatterns = [

    path(
        'apply/<int:job_id>/',
        views.apply_for_job,
        name='apply_for_job'
    ),

    path(
        'my-applications/',
        views.my_applications,
        name='my_applications'
    ),

    path(
        'recruiter-applications/',
        views.recruiter_applications,
        name='recruiter_applications'
    ),

    path(
        'update-status/<int:application_id>/',
        views.update_application_status,
        name='update_application_status'
    ),

]
