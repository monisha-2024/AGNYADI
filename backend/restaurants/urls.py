
from django.urls import path

from .views import (
    RestaurantListView,
    RestaurantDetailView,
    AdminRestaurantListCreateView,
    AdminRestaurantDetailView,
    AdminMenuItemListCreateView,
    AdminMenuItemDetailView,
)

urlpatterns = [
    # Buyer APIs
    path('', RestaurantListView.as_view()),
    path('<int:pk>/', RestaurantDetailView.as_view()),

    # Admin restaurant APIs
    path('admin/', AdminRestaurantListCreateView.as_view()),
    path('admin/<int:pk>/', AdminRestaurantDetailView.as_view()),

    # Admin menu APIs
    path('admin/menu-items/', AdminMenuItemListCreateView.as_view()),
    path('admin/menu-items/<int:pk>/', AdminMenuItemDetailView.as_view()),
]
