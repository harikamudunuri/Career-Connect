from django.contrib import admin
from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'company',
        'location',
        'job_type',
        'recruiter',
        'is_active',
        'created_at'
    )

    list_filter = (
        'job_type',
        'is_active',
        'created_at'
    )

    search_fields = (
        'title',
        'company',
        'location',
        'recruiter__username'
    )

    ordering = ('-created_at',)