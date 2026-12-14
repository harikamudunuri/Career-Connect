
from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('job-seeker/dashboard/', views.job_seeker_dashboard, name='job_seeker_dashboard'),
    path('recruiter/dashboard/', views.recruiter_dashboard, name='recruiter_dashboard'),
]
