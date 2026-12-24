from decimal import Decimal
from django.db import transaction
from django.db.models import Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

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
from .permissions import IsAdminOrReadOnly, IsAdminRole
from .serializers import (
    CategorySerializer,
    FoodCartSerializer,
    MenuItemSerializer,
    OrderSerializer,
    ProductCartSerializer,
    ProductFavoriteSerializer,
    ProductSerializer,
    RegisterSerializer,
    RestaurantFavoriteSerializer,
    RestaurantSerializer,
    UserSerializer,
)


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        'status': 'success',
        'message': 'ShopBite backend is running',
    })


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def me_view(request):
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)

    allowed_fields = ('phone_number', 'address', 'pincode')
    update_data = {
        field: request.data[field]
        for field in allowed_fields
        if field in request.data
    }
    serializer = UserSerializer(request.user, data=update_data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('id')
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Product.objects.select_related('category').all()
        if not (self.request.user.is_authenticated and (self.request.user.role == 'admin' or self.request.user.is_staff)):
            queryset = queryset.filter(is_available=True)

        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        category = self.request.query_params.get('category', '').strip()
        if category:
            if category.isdigit():
                queryset = queryset.filter(category_id=int(category))
            else:
                queryset = queryset.filter(category__name__iexact=category)

        ordering = self.request.query_params.get('ordering', '').strip()
        if ordering in ('price', '-price', 'created_at', '-created_at'):
            queryset = queryset.order_by(ordering)
        else:
            queryset = queryset.order_by('id')

        return queryset


class RestaurantViewSet(viewsets.ModelViewSet):
    serializer_class = RestaurantSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Restaurant.objects.all()
        if not (self.request.user.is_authenticated and (self.request.user.role == 'admin' or self.request.user.is_staff)):
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(cuisine__icontains=search)
            )

        cuisine = self.request.query_params.get('cuisine', '').strip()
        if cuisine:
            queryset = queryset.filter(cuisine__iexact=cuisine)

        return queryset.order_by('id')

    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def menu(self, request, pk=None):
        restaurant = get_object_or_404(Restaurant, pk=pk, is_active=True)
        items = MenuItem.objects.filter(restaurant=restaurant).order_by('category', 'id')
        serializer = MenuItemSerializer(items, many=True)
        return Response(serializer.data)


# --- Product Cart Views ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def product_cart_detail(request):
    cart, _ = ProductCart.objects.get_or_create(user=request.user)
    return Response(ProductCartSerializer(cart).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def product_cart_add_item(request):
    product_id = request.data.get('product') or request.data.get('product_id')
    try:
        quantity = int(request.data.get('quantity', 1))
    except (TypeError, ValueError):
        return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

    if not product_id or quantity < 1:
        return Response(
            {'detail': 'Valid product and positive quantity are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    product = get_object_or_404(Product, pk=product_id)
    if not product.is_available:
        return Response(
            {'detail': 'This product is currently unavailable.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart, _ = ProductCart.objects.get_or_create(user=request.user)
    item = ProductCartItem.objects.filter(cart=cart, product=product).first()
    new_qty = (item.quantity + quantity) if item else quantity

    if new_qty > product.stock:
        return Response(
            {'detail': f'Insufficient stock. Available: {product.stock}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if item:
        item.quantity = new_qty
        item.save(update_fields=['quantity'])
    else:
        ProductCartItem.objects.create(cart=cart, product=product, quantity=new_qty)

    return Response(ProductCartSerializer(cart).data, status=status.HTTP_200_OK)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def product_cart_item_detail(request, pk):
    cart, _ = ProductCart.objects.get_or_create(user=request.user)
    item = get_object_or_404(ProductCartItem, pk=pk, cart=cart)

    if request.method == 'DELETE':
        item.delete()
        return Response(ProductCartSerializer(cart).data, status=status.HTTP_200_OK)

    try:
        quantity = int(request.data.get('quantity', 0))
    except (TypeError, ValueError):
        return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

    if quantity < 1:
        return Response(
            {'detail': 'Quantity must be at least 1.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not item.product.is_available:
        return Response(
            {'detail': 'This product is currently unavailable.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if quantity > item.product.stock:
        return Response(
            {'detail': f'Insufficient stock. Available: {item.product.stock}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    item.quantity = quantity
    item.save(update_fields=['quantity'])
    return Response(ProductCartSerializer(cart).data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def product_cart_clear(request):
    cart, _ = ProductCart.objects.get_or_create(user=request.user)
    cart.items.all().delete()
    return Response(ProductCartSerializer(cart).data, status=status.HTTP_200_OK)


# --- Food Cart Views ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def food_cart_detail(request):
    cart, _ = FoodCart.objects.get_or_create(user=request.user)
    return Response(FoodCartSerializer(cart).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def food_cart_add_item(request):
    menu_item_id = request.data.get('menu_item') or request.data.get('menu_item_id')
    try:
        quantity = int(request.data.get('quantity', 1))
    except (TypeError, ValueError):
        return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

    if not menu_item_id or quantity < 1:
        return Response(
            {'detail': 'Valid menu_item and positive quantity are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    menu_item = get_object_or_404(MenuItem.objects.select_related('restaurant'), pk=menu_item_id)
    if not menu_item.is_available or not menu_item.restaurant.is_active:
        return Response(
            {'detail': 'This menu item or restaurant is currently unavailable.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    cart, _ = FoodCart.objects.get_or_create(user=request.user)
    item = FoodCartItem.objects.filter(cart=cart, menu_item=menu_item).first()
    if item:
        item.quantity += quantity
        item.save(update_fields=['quantity'])
    else:
        FoodCartItem.objects.create(cart=cart, menu_item=menu_item, quantity=quantity)

    return Response(FoodCartSerializer(cart).data, status=status.HTTP_200_OK)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def food_cart_item_detail(request, pk):
    cart, _ = FoodCart.objects.get_or_create(user=request.user)
    item = get_object_or_404(FoodCartItem, pk=pk, cart=cart)

    if request.method == 'DELETE':
        item.delete()
        return Response(FoodCartSerializer(cart).data, status=status.HTTP_200_OK)

    try:
        quantity = int(request.data.get('quantity', 0))
    except (TypeError, ValueError):
        return Response({'detail': 'Invalid quantity.'}, status=status.HTTP_400_BAD_REQUEST)

    if quantity < 1:
        return Response(
            {'detail': 'Quantity must be at least 1.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not item.menu_item.is_available or not item.menu_item.restaurant.is_active:
        return Response(
            {'detail': 'This menu item or restaurant is currently unavailable.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    item.quantity = quantity
    item.save(update_fields=['quantity'])
    return Response(FoodCartSerializer(cart).data, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def food_cart_clear(request):
    cart, _ = FoodCart.objects.get_or_create(user=request.user)
    cart.items.all().delete()
    return Response(FoodCartSerializer(cart).data, status=status.HTTP_200_OK)


# --- Checkout & Order Views ---

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def order_checkout(request):
    order_type = request.data.get('order_type')
    delivery_address = (request.data.get('delivery_address') or '').strip()
    customer_phone = (request.data.get('customer_phone') or request.user.phone_number or '').strip()
    pincode = (request.data.get('pincode') or request.user.pincode or '').strip()

    if order_type not in (Order.TYPE_PRODUCT, Order.TYPE_FOOD):
        return Response(
            {'detail': 'order_type must be "product" or "food".'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not delivery_address:
        return Response(
            {'detail': 'delivery_address is required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not customer_phone or len(customer_phone) < 7:
        return Response(
            {'detail': 'A valid customer_phone is required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    with transaction.atomic():
        if order_type == Order.TYPE_PRODUCT:
            cart, _ = ProductCart.objects.get_or_create(user=request.user)
            cart_items = list(cart.items.select_related('product').select_for_update())
            if not cart_items:
                return Response(
                    {'detail': 'Your product cart is empty.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            total_amount = 0
            for ci in cart_items:
                if not ci.product.is_available:
                    return Response(
                        {'detail': f'Product "{ci.product.name}" is unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                if ci.quantity > ci.product.stock:
                    return Response(
                        {'detail': f'Insufficient stock for "{ci.product.name}". Available: {ci.product.stock}.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                total_amount += ci.product.price * ci.quantity

            order = Order.objects.create(
                user=request.user,
                order_type=Order.TYPE_PRODUCT,
                total_amount=total_amount,
                status=Order.STATUS_PENDING,
                delivery_address=delivery_address,
                customer_name=request.user.full_name or request.user.email,
                customer_email=request.user.email,
                customer_phone=customer_phone,
                pincode=pincode,
            )

            for ci in cart_items:
                OrderItem.objects.create(
                    order=order,
                    product=ci.product,
                    item_name=ci.product.name,
                    unit_price=ci.product.price,
                    quantity=ci.quantity,
                )
                ci.product.stock -= ci.quantity
                ci.product.save(update_fields=['stock'])

            cart.items.all().delete()
        else:
            cart, _ = FoodCart.objects.get_or_create(user=request.user)
            cart_items = list(cart.items.select_related('menu_item__restaurant'))
            if not cart_items:
                return Response(
                    {'detail': 'Your food cart is empty.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            total_amount = 0
            for ci in cart_items:
                if not ci.menu_item.is_available or not ci.menu_item.restaurant.is_active:
                    return Response(
                        {'detail': f'Menu item "{ci.menu_item.name}" is unavailable.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                total_amount += ci.menu_item.price * ci.quantity

            order = Order.objects.create(
                user=request.user,
                order_type=Order.TYPE_FOOD,
                total_amount=total_amount,
                status=Order.STATUS_PENDING,
                delivery_address=delivery_address,
                customer_name=request.user.full_name or request.user.email,
                customer_email=request.user.email,
                customer_phone=customer_phone,
                pincode=pincode,
            )

            for ci in cart_items:
                OrderItem.objects.create(
                    order=order,
                    menu_item=ci.menu_item,
                    item_name=ci.menu_item.name,
                    unit_price=ci.menu_item.price,
                    quantity=ci.quantity,
                )

            cart.items.all().delete()

    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_list(request):
    orders = Order.objects.filter(user=request.user).prefetch_related('items').order_by('-created_at')
    return Response(OrderSerializer(orders, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):
    order = get_object_or_404(Order.objects.prefetch_related('items'), pk=pk, user=request.user)
    return Response(OrderSerializer(order).data)


# --- Admin & MenuItem CRUD Views ---

class MenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.select_related('restaurant').all().order_by('id')
    serializer_class = MenuItemSerializer
    permission_classes = [IsAdminOrReadOnly]


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_dashboard(request):
    orders = Order.objects.all()
    total_sales = (
        orders.exclude(status=Order.STATUS_CANCELLED)
        .aggregate(total=Sum('total_amount'))['total']
        or Decimal('0.00')
    )
    return Response({
        'total_orders': orders.count(),
        'pending_orders': orders.filter(status=Order.STATUS_PENDING).count(),
        'confirmed_orders': orders.filter(status=Order.STATUS_CONFIRMED).count(),
        'delivered_orders': orders.filter(status=Order.STATUS_DELIVERED).count(),
        'cancelled_orders': orders.filter(status=Order.STATUS_CANCELLED).count(),
        'total_sales': f'{total_sales:.2f}',
    })


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_order_list(request):
    orders = Order.objects.prefetch_related('items').all().order_by('-created_at')
    return Response(OrderSerializer(orders, many=True).data)


ALLOWED_STATUS_TRANSITIONS = {
    Order.STATUS_PENDING: {Order.STATUS_CONFIRMED, Order.STATUS_CANCELLED},
    Order.STATUS_CONFIRMED: {Order.STATUS_DELIVERED, Order.STATUS_CANCELLED},
    Order.STATUS_DELIVERED: set(),
    Order.STATUS_CANCELLED: set(),
}


@api_view(['PATCH'])
@permission_classes([IsAdminRole])
def admin_order_update(request, pk):
    order = get_object_or_404(Order.objects.prefetch_related('items'), pk=pk)
    new_status = request.data.get('status')

    if new_status not in dict(Order.STATUS_CHOICES):
        return Response(
            {'detail': 'Invalid order status.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if new_status != order.status and new_status not in ALLOWED_STATUS_TRANSITIONS.get(order.status, set()):
        return Response(
            {'detail': f'Cannot transition order from "{order.status}" to "{new_status}".'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    order.status = new_status
    order.save(update_fields=['status'])
    return Response(OrderSerializer(order).data)


# --- Favorites Views ---

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def favorites_list(request):
    prod_favs = ProductFavorite.objects.filter(user=request.user).select_related('product__category').order_by('-created_at')
    rest_favs = RestaurantFavorite.objects.filter(user=request.user).select_related('restaurant').order_by('-created_at')
    return Response({
        'products': ProductFavoriteSerializer(prod_favs, many=True).data,
        'restaurants': RestaurantFavoriteSerializer(rest_favs, many=True).data,
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def favorite_product_add(request):
    product_id = request.data.get('product') or request.data.get('product_id')
    if not product_id:
        return Response({'detail': 'product is required.'}, status=status.HTTP_400_BAD_REQUEST)
    product = get_object_or_404(Product, pk=product_id)
    fav, created = ProductFavorite.objects.get_or_create(user=request.user, product=product)
    return Response(
        ProductFavoriteSerializer(fav).data,
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def favorite_product_remove(request, product_id):
    fav = get_object_or_404(ProductFavorite, user=request.user, product_id=product_id)
    fav.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def favorite_restaurant_add(request):
    restaurant_id = request.data.get('restaurant') or request.data.get('restaurant_id')
    if not restaurant_id:
        return Response({'detail': 'restaurant is required.'}, status=status.HTTP_400_BAD_REQUEST)
    restaurant = get_object_or_404(Restaurant, pk=restaurant_id)
    fav, created = RestaurantFavorite.objects.get_or_create(user=request.user, restaurant=restaurant)
    return Response(
        RestaurantFavoriteSerializer(fav).data,
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def favorite_restaurant_remove(request, restaurant_id):
    fav = get_object_or_404(RestaurantFavorite, user=request.user, restaurant_id=restaurant_id)
    fav.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
