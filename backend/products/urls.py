
from django.urls import path

from .views import (
    ProductListView,
    ProductDetailView,
    CategoryListView,
    AdminProductListCreateView,
    AdminProductDetailView,
    AdminCategoryListCreateView,
    AdminCategoryDetailView,
)

urlpatterns = [
    # Buyer APIs
    path('', ProductListView.as_view(), name='product-list'),
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('<int:pk>/', ProductDetailView.as_view(), name='product-detail'),

    # Admin product APIs
    path('admin/', AdminProductListCreateView.as_view()),
    path('admin/<int:pk>/', AdminProductDetailView.as_view()),

    # Admin category APIs
    path('admin/categories/', AdminCategoryListCreateView.as_view()),
    path('admin/categories/<int:pk>/', AdminCategoryDetailView.as_view()),
]
