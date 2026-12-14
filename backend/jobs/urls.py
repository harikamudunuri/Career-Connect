
from django.urls import path
from . import views
from . import api_views

urlpatterns = [
    # Existing website pages
    path('create/', views.create_job, name='create_job'),
    path('browse/', views.job_list, name='job_list'),
    path('detail/<int:job_id>/', views.job_detail, name='job_detail'),
    path('my-posted-jobs/', views.my_posted_jobs, name='my_posted_jobs'),
    path('deactivate/<int:job_id>/', views.deactivate_job, name='deactivate_job'),
    path('reactivate/<int:job_id>/', views.reactivate_job, name='reactivate_job'),
    path('edit/<int:job_id>/', views.edit_job, name='edit_job'),

    # Frontend API
    path('api/', api_views.jobs_api, name='jobs_api'),
]
