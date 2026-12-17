
import requests

from django.conf import settings
from django.db import connection

from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed


class SupabaseUser:
    def __init__(self, user_id, email, full_name, role):
        self.id = user_id
        self.pk = user_id
        self.email = email
        self.full_name = full_name
        self.role = role
        self.is_authenticated = True
        self.is_anonymous = False
        self.is_active = True


class SupabaseAuthentication(BaseAuthentication):

    def authenticate(self, request):
        auth_header = get_authorization_header(request).split()

        if not auth_header:
            return None

        if len(auth_header) != 2 or auth_header[0].lower() != b"bearer":
            raise AuthenticationFailed("Invalid authorization header.")

        token = auth_header[1].decode("utf-8")

        try:
            response = requests.get(
                settings.SUPABASE_URL.rstrip("/") + "/auth/v1/user",
                headers={
                    "apikey": settings.SUPABASE_PUBLISHABLE_KEY,
                    "Authorization": f"Bearer {token}",
                },
                timeout=10,
            )

        except requests.RequestException:
            raise AuthenticationFailed("Could not contact Supabase.")

        if response.status_code != 200:
            print("SUPABASE AUTH STATUS:", response.status_code)
            print("SUPABASE AUTH RESPONSE:", response.text[:500])

            raise AuthenticationFailed("Invalid or expired login token.")

        user_data = response.json()

        user_id = user_data.get("id")
        email = user_data.get("email", "")

        if not user_id:
            raise AuthenticationFailed("Supabase returned no user ID.")

        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT full_name, role
                    FROM public.profiles
                    WHERE id = %s
                    """,
                    [user_id],
                )

                profile = cursor.fetchone()

        except Exception:
            raise AuthenticationFailed("Could not retrieve the user profile.")

        if not profile:
            raise AuthenticationFailed("User profile was not found.")

        full_name, role = profile

        user = SupabaseUser(
            user_id,
            email,
            full_name,
            role
        )

        return (user, token)

    def authenticate_header(self, request):
        return "Bearer"
