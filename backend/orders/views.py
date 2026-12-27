from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Count, Q
from django.utils import timezone
from django.contrib.auth.models import User

from products.models import Product, ProductCategory
from restaurants.models import Restaurant, MenuItem
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, IsAdminUser

from .models import Order
from .serializers import OrderSerializer, AdminOrderSerializer


# BUYER APIs

class OrderCreateView(generics.CreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]


class MyOrdersView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            customer=self.request.user
        ).prefetch_related("items")


# ADMIN APIs

class AdminOrderListView(generics.ListAPIView):
    serializer_class = AdminOrderSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return Order.objects.select_related(
            "customer"
        ).prefetch_related(
            "items__product",
            "items__menu_item"
        ).order_by("-created_at")


class AdminOrderDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = AdminOrderSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return Order.objects.select_related(
            "customer"
        ).prefetch_related(
            "items__product",
            "items__menu_item"
        )

class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = timezone.localdate()

        delivered_revenue = Order.objects.filter(
            status="delivered"
        ).aggregate(
            total=Sum("total_amount")
        )["total"] or 0

        data = {
            "total_orders": Order.objects.count(),

            "today_orders": Order.objects.filter(
                created_at__date=today
            ).count(),

            "pending_orders": Order.objects.filter(
                status="pending"
            ).count(),

            "total_revenue": delivered_revenue,

            "total_products": Product.objects.count(),

            "low_stock_products": Product.objects.filter(
                stock__lte=5
            ).count(),

            "total_categories": ProductCategory.objects.count(),

            "total_restaurants": Restaurant.objects.count(),

            "total_menu_items": MenuItem.objects.count(),

            "total_customers": User.objects.filter(
                is_staff=False
            ).count(),

            "recent_orders": AdminOrderSerializer(
                Order.objects.select_related(
                    "customer"
                ).prefetch_related(
                    "items__product",
                    "items__menu_item"
                ).order_by("-created_at")[:5],
                many=True
            ).data,
        }

        return Response(data)
