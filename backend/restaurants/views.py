
from rest_framework import generics
from rest_framework.permissions import IsAdminUser

from .models import Restaurant, MenuItem
from .serializers import RestaurantSerializer, MenuItemSerializer


# BUYER APIs

class RestaurantListView(generics.ListAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer


class RestaurantDetailView(generics.RetrieveAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer


# ADMIN RESTAURANT APIs

class AdminRestaurantListCreateView(generics.ListCreateAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsAdminUser]


class AdminRestaurantDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [IsAdminUser]


# ADMIN MENU APIs

class AdminMenuItemListCreateView(generics.ListCreateAPIView):
    queryset = MenuItem.objects.all().select_related("restaurant")
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminUser]


class AdminMenuItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MenuItem.objects.all().select_related("restaurant")
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminUser]
