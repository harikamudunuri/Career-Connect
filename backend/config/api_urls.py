
from django.urls import path

from accounts import api_views as account_api
from jobs import api_views as job_api
from applications import api_views as application_api

urlpatterns = [
    path("csrf/", account_api.csrf_token, name="api_csrf"),

    path("auth/register/", account_api.register_api, name="api_register"),
    path("auth/login/", account_api.login_api, name="api_login"),
    path("auth/logout/", account_api.logout_api, name="api_logout"),
    path("auth/me/", account_api.me_api, name="api_me"),

    path("jobs/create/", job_api.create_job_api, name="api_create_job"),
    path("jobs/mine/", job_api.my_jobs_api, name="api_my_jobs"),
    path(
        "jobs/<int:job_id>/apply/",
        application_api.apply_for_job_api,
        name="api_apply_job",
    ),

    path(
        "applications/mine/",
        application_api.my_applications_api,
        name="api_my_applications",
    ),

    path(
        "jobs/<int:job_id>/deactivate/",
        lambda request, job_id: job_api.toggle_job_api(request, job_id, False),
        name="api_deactivate_job",
    ),
    path(
        "jobs/<int:job_id>/reactivate/",
        lambda request, job_id: job_api.toggle_job_api(request, job_id, True),
        name="api_reactivate_job",
    ),
]
