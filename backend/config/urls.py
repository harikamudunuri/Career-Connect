
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views
from accounts import views

urlpatterns = [

    # Django Admin
    path('admin/', admin.site.urls),

    # Homepage
    path('', views.home, name='home'),

    # API endpoints for frontend-backend connection
    path('api/', include('config.api_urls')),

    # Accounts: registration and dashboards
    path('accounts/', include('accounts.urls')),

    # Jobs: browsing, posting, editing and management
    path('jobs/', include('jobs.urls')),

    # Applications: applying and tracking
    path('applications/', include('applications.urls')),

    # Login
    path(
        'accounts/login/',
        auth_views.LoginView.as_view(
            template_name='accounts/login.html'
        ),
        name='login'
    ),

    # Logout
    path(
        'accounts/logout/',
        auth_views.LogoutView.as_view(),
        name='logout'
    ),
]

# Serve uploaded media files during development
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
