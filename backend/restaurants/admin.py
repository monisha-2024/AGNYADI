
from django.contrib import admin
from .models import Restaurant, MenuItem


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "address",
        "phone",
        "is_open",
    )
    list_filter = ("is_open",)
    search_fields = ("name", "address")
    list_editable = ("is_open",)


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "restaurant",
        "price",
        "is_available",
    )
    list_filter = ("restaurant", "is_available")
    search_fields = ("name", "restaurant__name")
    list_editable = ("price", "is_available")
    list_per_page = 20
