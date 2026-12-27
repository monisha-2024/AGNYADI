
from django.contrib import admin
from .models import Product, ProductCategory

@admin.register(ProductCategory)
class ProductCategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "category",
        "price",
        "stock",
        "is_available",
    )
    list_filter = ("category", "is_available")
    search_fields = ("name", "description")
    list_editable = ("price", "stock", "is_available")
    list_per_page = 20