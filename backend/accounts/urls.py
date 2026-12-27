
from django.urls import path
from .views import RegisterView, ProfileView, AdminSessionView,AdminCustomerListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('admin-session/', AdminSessionView.as_view(), name='admin-session'),
    path('admin/customers/', AdminCustomerListView.as_view(), name='admin-customers'),
]
