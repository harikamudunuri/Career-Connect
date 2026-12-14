
import json
from django.contrib.auth import authenticate, login, logout, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

User = get_user_model()


def read_json(request):
    try:
        return json.loads(request.body.decode("utf-8") or "{}")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return None


def user_data(user):
    return {
        "username": user.username,
        "name": user.first_name or user.username,
        "email": user.email,
        "role": user.role,
    }


@require_GET
@ensure_csrf_cookie
def csrf_token(request):
    return JsonResponse({"success": True})


@require_POST
def register_api(request):
    data = read_json(request)
    if data is None:
        return JsonResponse({"message": "Invalid request data."}, status=400)

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")
    role = data.get("role", "")

    if not all([name, email, password, role]):
        return JsonResponse({"message": "Please fill in all fields."}, status=400)

    if role not in ["job_seeker", "recruiter"]:
        return JsonResponse({"message": "Please select a valid account type."}, status=400)

    if User.objects.filter(email__iexact=email).exists():
        return JsonResponse({"message": "An account with this email already exists."}, status=400)

    try:
        validate_password(password)
    except ValidationError as error:
        return JsonResponse({"message": " ".join(error.messages)}, status=400)

    base_username = email.split("@")[0][:140] or "user"
    username = base_username
    counter = 1

    while User.objects.filter(username=username).exists():
        username = f"{base_username[:140]}{counter}"
        counter += 1

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=name,
        role=role,
    )

    login(request, user)
    return JsonResponse({
        "success": True,
        "message": "Registration successful.",
        "user": user_data(user),
    }, status=201)


@require_POST
def login_api(request):
    data = read_json(request)
    if data is None:
        return JsonResponse({"message": "Invalid request data."}, status=400)

    email = str(data.get("email", "")).strip()
    password = data.get("password", "")
    role = data.get("role", "")

    if not email or not password or not role:
        return JsonResponse({"message": "Please fill in all fields."}, status=400)

    user_record = User.objects.filter(email__iexact=email).first()
    if not user_record:
        return JsonResponse({"message": "Invalid email or password."}, status=400)

    user = authenticate(request, username=user_record.username, password=password)

    if user is None:
        return JsonResponse({"message": "Invalid email or password."}, status=400)

    if user.role != role:
        return JsonResponse({"message": "Please select the correct account type."}, status=400)

    login(request, user)
    return JsonResponse({
        "success": True,
        "message": "Login successful.",
        "user": user_data(user),
    })


@require_POST
def logout_api(request):
    logout(request)
    return JsonResponse({"success": True, "message": "Logged out successfully."})


@require_GET
def me_api(request):
    if not request.user.is_authenticated:
        return JsonResponse({"authenticated": False})

    return JsonResponse({
        "authenticated": True,
        "user": user_data(request.user),
    })
