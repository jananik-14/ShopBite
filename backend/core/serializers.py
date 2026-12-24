from django.contrib.auth import get_user_model
from rest_framework import serializers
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
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'full_name', 'role', 'phone_number', 'address', 'pincode')
        read_only_fields = ('id', 'role')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'full_name', 'password')
        extra_kwargs = {
            'username': {'required': False},
        }

    def create(self, validated_data):
        email = validated_data['email'].lower().strip()
        username = validated_data.get('username') or email
        user = User.objects.create_user(
            username=username,
            email=email,
            full_name=validated_data['full_name'].strip(),
            password=validated_data['password'],
            role=User.ROLE_CUSTOMER,
        )
        return user


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'name', 'description', 'icon_name')


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Product
        fields = (
            'id',
            'category',
            'category_name',
            'name',
            'description',
            'price',
            'image_url',
            'stock',
            'is_available',
            'created_at',
            'updated_at',
        )


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = (
            'id',
            'restaurant',
            'category',
            'name',
            'description',
            'price',
            'image_url',
            'is_available',
        )


class RestaurantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = (
            'id',
            'name',
            'cuisine',
            'description',
            'rating',
            'delivery_time',
            'delivery_fee',
            'image_url',
            'is_active',
            'created_at',
        )


class ProductCartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    unit_price = serializers.DecimalField(
        source='product.price', max_digits=10, decimal_places=2, read_only=True
    )
    image_url = serializers.URLField(source='product.image_url', read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = ProductCartItem
        fields = (
            'id',
            'product',
            'product_name',
            'unit_price',
            'image_url',
            'quantity',
            'line_total',
        )

    def get_line_total(self, obj):
        return f'{obj.product.price * obj.quantity:.2f}'


class ProductCartSerializer(serializers.ModelSerializer):
    items = ProductCartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()

    class Meta:
        model = ProductCart
        fields = ('id', 'items', 'subtotal', 'total', 'updated_at')

    def get_subtotal(self, obj):
        total = sum(item.product.price * item.quantity for item in obj.items.select_related('product'))
        return f'{total:.2f}'

    def get_total(self, obj):
        return self.get_subtotal(obj)


class FoodCartItemSerializer(serializers.ModelSerializer):
    menu_item_name = serializers.CharField(source='menu_item.name', read_only=True)
    restaurant_name = serializers.CharField(
        source='menu_item.restaurant.name', read_only=True
    )
    unit_price = serializers.DecimalField(
        source='menu_item.price', max_digits=10, decimal_places=2, read_only=True
    )
    image_url = serializers.URLField(source='menu_item.image_url', read_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = FoodCartItem
        fields = (
            'id',
            'menu_item',
            'menu_item_name',
            'restaurant_name',
            'unit_price',
            'image_url',
            'quantity',
            'line_total',
        )

    def get_line_total(self, obj):
        return f'{obj.menu_item.price * obj.quantity:.2f}'


class FoodCartSerializer(serializers.ModelSerializer):
    items = FoodCartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()

    class Meta:
        model = FoodCart
        fields = ('id', 'items', 'subtotal', 'total', 'updated_at')

    def get_subtotal(self, obj):
        total = sum(item.menu_item.price * item.quantity for item in obj.items.select_related('menu_item'))
        return f'{total:.2f}'

    def get_total(self, obj):
        return self.get_subtotal(obj)


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'menu_item', 'item_name', 'unit_price', 'quantity')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            'id',
            'order_type',
            'total_amount',
            'status',
            'delivery_address',
            'customer_name',
            'customer_email',
            'customer_phone',
            'pincode',
            'created_at',
            'items',
        )
        read_only_fields = fields


class ProductFavoriteSerializer(serializers.ModelSerializer):
    product_detail = ProductSerializer(source='product', read_only=True)

    class Meta:
        model = ProductFavorite
        fields = ('id', 'product', 'product_detail', 'created_at')
        read_only_fields = ('id', 'created_at')


class RestaurantFavoriteSerializer(serializers.ModelSerializer):
    restaurant_detail = RestaurantSerializer(source='restaurant', read_only=True)

    class Meta:
        model = RestaurantFavorite
        fields = ('id', 'restaurant', 'restaurant_detail', 'created_at')
        read_only_fields = ('id', 'created_at')
