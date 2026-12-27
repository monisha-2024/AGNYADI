from django.contrib.auth.models import User
from django.contrib.auth import login as django_login
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    authentication_classes = []


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "is_staff": request.user.is_staff,
        })


class AdminSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        if not user.is_active or not user.is_staff:
            return Response(
                {"detail": "Admin access denied."},
                status=status.HTTP_403_FORBIDDEN
            )

        django_login(
            request._request,
            user,
            backend="django.contrib.auth.backends.ModelBackend"
        )

        return Response({
            "message": "Admin session created.",
            "redirect_url": "http://127.0.0.1:8000/admin/"
        })

class AdminCustomerListView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        customers = User.objects.filter(
            is_staff=False
        ).order_by("-date_joined")

        data = [
            {
                "id": customer.id,
                "username": customer.username,
                "email": customer.email,
                "date_joined": customer.date_joined,
                "is_active": customer.is_active,
            }
            for customer in customers
        ]

        return Response(data)
