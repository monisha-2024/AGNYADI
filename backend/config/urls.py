
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),

    # Authentication
    path('api/accounts/', include('accounts.urls')),
    path('api/accounts/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/accounts/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Products
    path('api/products/', include('products.urls')),

    # Restaurants
    path('api/restaurants/', include('restaurants.urls')),

    # Orders
    path('api/orders/', include('orders.urls')),
]
