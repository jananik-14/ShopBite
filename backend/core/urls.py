from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    CategoryViewSet,
    MenuItemViewSet,
    ProductViewSet,
    RegisterView,
    RestaurantViewSet,
    admin_dashboard,
    admin_order_list,
    admin_order_update,
    favorite_product_add,
    favorite_product_remove,
    favorite_restaurant_add,
    favorite_restaurant_remove,
    favorites_list,
    food_cart_add_item,
    food_cart_clear,
    food_cart_detail,
    food_cart_item_detail,
    health_check,
    me_view,
    order_checkout,
    order_detail,
    order_list,
    product_cart_add_item,
    product_cart_clear,
    product_cart_detail,
    product_cart_item_detail,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'restaurants', RestaurantViewSet, basename='restaurant')
router.register(r'menu-items', MenuItemViewSet, basename='menuitem')

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='auth-login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='auth-token-refresh'),
    path('auth/me/', me_view, name='auth-me'),
    path('cart/products/', product_cart_detail, name='product-cart-detail'),
    path('cart/products/items/', product_cart_add_item, name='product-cart-add'),
    path('cart/products/items/<int:pk>/', product_cart_item_detail, name='product-cart-item'),
    path('cart/products/clear/', product_cart_clear, name='product-cart-clear'),
    path('cart/food/', food_cart_detail, name='food-cart-detail'),
    path('cart/food/items/', food_cart_add_item, name='food-cart-add'),
    path('cart/food/items/<int:pk>/', food_cart_item_detail, name='food-cart-item'),
    path('cart/food/clear/', food_cart_clear, name='food-cart-clear'),
    path('orders/checkout/', order_checkout, name='order-checkout'),
    path('orders/', order_list, name='order-list'),
    path('orders/<int:pk>/', order_detail, name='order-detail'),
    path('favorites/', favorites_list, name='favorites-list'),
    path('favorites/products/', favorite_product_add, name='favorite-product-add'),
    path('favorites/products/<int:product_id>/', favorite_product_remove, name='favorite-product-remove'),
    path('favorites/restaurants/', favorite_restaurant_add, name='favorite-restaurant-add'),
    path('favorites/restaurants/<int:restaurant_id>/', favorite_restaurant_remove, name='favorite-restaurant-remove'),
    path('admin/dashboard/', admin_dashboard, name='admin-dashboard'),
    path('admin/orders/', admin_order_list, name='admin-order-list'),
    path('admin/orders/<int:pk>/', admin_order_update, name='admin-order-update'),
    path('', include(router.urls)),
]
