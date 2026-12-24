from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    Category,
    FoodCart,
    FoodCartItem,
    MenuItem,
    Order,
    OrderItem,
    Product,
    ProductCart,
    ProductCartItem,
    ProductFavorite,
    Restaurant,
    RestaurantFavorite,
    User,
)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'full_name', 'role', 'is_staff', 'is_active')
    list_filter = ('role', 'is_staff', 'is_active')
    search_fields = ('email', 'full_name', 'username')
    ordering = ('email',)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'icon_name')
    search_fields = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'stock', 'is_available')
    list_filter = ('category', 'is_available')
    search_fields = ('name', 'description')


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'cuisine', 'rating', 'delivery_time', 'delivery_fee', 'is_active')
    list_filter = ('cuisine', 'is_active')
    search_fields = ('name', 'cuisine')


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ('name', 'restaurant', 'category', 'price', 'is_available')
    list_filter = ('restaurant', 'category', 'is_available')
    search_fields = ('name', 'description')


@admin.register(ProductCart)
class ProductCartAdmin(admin.ModelAdmin):
    list_display = ('user', 'updated_at')
    search_fields = ('user__email',)


@admin.register(ProductCartItem)
class ProductCartItemAdmin(admin.ModelAdmin):
    list_display = ('cart', 'product', 'quantity')
    search_fields = ('product__name', 'cart__user__email')


@admin.register(FoodCart)
class FoodCartAdmin(admin.ModelAdmin):
    list_display = ('user', 'updated_at')
    search_fields = ('user__email',)


@admin.register(FoodCartItem)
class FoodCartItemAdmin(admin.ModelAdmin):
    list_display = ('cart', 'menu_item', 'quantity')
    search_fields = ('menu_item__name', 'cart__user__email')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'order_type', 'total_amount', 'status', 'created_at')
    list_filter = ('order_type', 'status')
    search_fields = ('user__email', 'delivery_address')


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'item_name', 'unit_price', 'quantity')
    search_fields = ('item_name',)


@admin.register(ProductFavorite)
class ProductFavoriteAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'created_at')
    search_fields = ('user__email', 'product__name')


@admin.register(RestaurantFavorite)
class RestaurantFavoriteAdmin(admin.ModelAdmin):
    list_display = ('user', 'restaurant', 'created_at')
    search_fields = ('user__email', 'restaurant__name')
