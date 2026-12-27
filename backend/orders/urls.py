
from django.urls import path

from .views import (
    OrderCreateView,
    MyOrdersView,
    AdminOrderListView,
    AdminOrderDetailView,
    AdminDashboardView,
)

urlpatterns = [
    # Buyer APIs
    path("", OrderCreateView.as_view(), name="create-order"),
    path("my-orders/", MyOrdersView.as_view(), name="my-orders"),

    # Admin APIs
    path("admin/", AdminOrderListView.as_view(), name="admin-orders"),
    path("admin/<int:pk>/", AdminOrderDetailView.as_view(), name="admin-order-detail"),
    path("admin/dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
]
