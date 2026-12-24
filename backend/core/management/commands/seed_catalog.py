from decimal import Decimal
from django.core.management.base import BaseCommand
from core.models import Category, MenuItem, Product, Restaurant


class Command(BaseCommand):
    help = 'Seed idempotent sample categories, products, restaurants, and menu items.'

    def handle(self, *args, **options):
        categories_data = [
            {
                'name': 'Fresh Groceries',
                'description': 'Organic fruits, vegetables & daily staples',
                'icon_name': 'Apple',
            },
            {
                'name': 'Bakery & Snacks',
                'description': 'Artisan breads, pastries & healthy bites',
                'icon_name': 'Croissant',
            },
            {
                'name': 'Beverages',
                'description': 'Cold-pressed juices, coffee & teas',
                'icon_name': 'Coffee',
            },
            {
                'name': 'Home Essentials',
                'description': 'Everyday household & kitchen supplies',
                'icon_name': 'Package',
            },
        ]

        cat_map = {}
        for c in categories_data:
            obj, created = Category.objects.update_or_create(
                name=c['name'],
                defaults={
                    'description': c['description'],
                    'icon_name': c['icon_name'],
                },
            )
            cat_map[obj.name] = obj
            self.stdout.write(f"Category: {obj.name} ({'created' if created else 'updated'})")

        products_data = [
            {
                'name': 'Fresh Apples',
                'category': 'Fresh Groceries',
                'price': Decimal('120.00'),
                'stock': 50,
                'description': 'Crisp, sweet farm-fresh red apples (1 kg pack).',
                'image_url': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Banana',
                'category': 'Fresh Groceries',
                'price': Decimal('60.00'),
                'stock': 80,
                'description': 'Naturally ripened yellow bananas (1 dozen).',
                'image_url': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Milk 1L',
                'category': 'Fresh Groceries',
                'price': Decimal('55.00'),
                'stock': 40,
                'description': 'Fresh pasteurized full-cream dairy milk (1 Liter).',
                'image_url': 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Brown Bread',
                'category': 'Bakery & Snacks',
                'price': Decimal('45.00'),
                'stock': 35,
                'description': 'Soft whole-wheat brown bread loaf baked fresh daily.',
                'image_url': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
            },
            {
                'name': 'Orange Juice',
                'category': 'Beverages',
                'price': Decimal('90.00'),
                'stock': 30,
                'description': '100% pure cold-pressed Valencia orange juice (1 Liter).',
                'image_url': 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80',
            },
        ]

        for p in products_data:
            obj, created = Product.objects.update_or_create(
                name=p['name'],
                defaults={
                    'category': cat_map[p['category']],
                    'price': p['price'],
                    'stock': p['stock'],
                    'description': p['description'],
                    'image_url': p['image_url'],
                    'is_available': True,
                },
            )
            self.stdout.write(f"Product: {obj.name} ({'created' if created else 'updated'})")

        restaurants_data = [
            {
                'name': 'Green Bowl Kitchen',
                'cuisine': 'Healthy Bowls',
                'description': 'Wholesome grain bowls, crisp seasonal salads, and house-made dressings.',
                'rating': Decimal('4.8'),
                'delivery_time': '20-30 min',
                'delivery_fee': Decimal('0.00'),
                'image_url': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
                'menu': [
                    ('Signature Bowls', 'Avocado Quinoa Power Bowl', 'Tri-color quinoa, roasted sweet potato, avocado, and tahini.', Decimal('240.00'), 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'),
                    ('Signature Bowls', 'Herb Grilled Chicken Salad', 'Mixed greens, grilled chicken breast, cherry tomatoes, and vinaigrette.', Decimal('260.00'), 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'),
                    ('Wraps', 'Falafel Hummus Wrap', 'Warm whole-wheat wrap with crispy falafel, hummus, and greens.', Decimal('180.00'), 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80'),
                    ('Beverages', 'Mint Cucumber Cooler', 'Chilled cucumber, fresh mint, and lime refresher.', Decimal('95.00'), 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'Basil & Brick Oven',
                'cuisine': 'Italian',
                'description': 'Hand-stretched wood-fired pizzas and classic Italian comfort dishes.',
                'rating': Decimal('4.7'),
                'delivery_time': '25-35 min',
                'delivery_fee': Decimal('30.00'),
                'image_url': 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
                'menu': [
                    ('Wood-Fired Pizzas', 'Margherita Wood-Fired Pizza', 'San Marzano tomato sauce, fresh mozzarella, and sweet basil.', Decimal('290.00'), 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80'),
                    ('Wood-Fired Pizzas', 'Farmhouse Veggie Pizza', 'Bell peppers, olives, mushrooms, onions, and mozzarella.', Decimal('330.00'), 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'),
                    ('Pasta', 'Creamy Pesto Penne', 'Penne pasta tossed in fresh basil pesto and parmesan.', Decimal('250.00'), 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80'),
                    ('Sides', 'Garlic Herb Breadsticks', 'Oven-baked breadsticks brushed with garlic butter.', Decimal('120.00'), 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80'),
                ],
            },
            {
                'name': 'Saffron Street Bistro',
                'cuisine': 'Indian',
                'description': 'Aromatic Indian curries, freshly baked naan, and fragrant basmati rice.',
                'rating': Decimal('4.9'),
                'delivery_time': '30-40 min',
                'delivery_fee': Decimal('0.00'),
                'image_url': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
                'menu': [
                    ('Mains', 'Paneer Tikka Masala', 'Grilled cottage cheese cubes simmered in spiced tomato-cream gravy.', Decimal('280.00'), 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'),
                    ('Mains', 'Dal Makhani', 'Slow-cooked black lentils finished with butter and cream.', Decimal('220.00'), 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'),
                    ('Breads & Sides', 'Garlic Butter Naan (2 pcs)', 'Tandoor-baked flatbread brushed with roasted garlic butter.', Decimal('80.00'), 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'),
                    ('Rice', 'Jeera Basmati Rice', 'Fragrant cumin-tempered steamed basmati rice.', Decimal('130.00'), 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80'),
                ],
            },
        ]

        for r in restaurants_data:
            rest, created = Restaurant.objects.update_or_create(
                name=r['name'],
                defaults={
                    'cuisine': r['cuisine'],
                    'description': r['description'],
                    'rating': r['rating'],
                    'delivery_time': r['delivery_time'],
                    'delivery_fee': r['delivery_fee'],
                    'image_url': r['image_url'],
                    'is_active': True,
                },
            )
            self.stdout.write(f"Restaurant: {rest.name} ({'created' if created else 'updated'})")

            for m_cat, m_name, m_desc, m_price, m_img in r['menu']:
                m_obj, m_created = MenuItem.objects.update_or_create(
                    restaurant=rest,
                    name=m_name,
                    defaults={
                        'category': m_cat,
                        'description': m_desc,
                        'price': m_price,
                        'image_url': m_img,
                        'is_available': True,
                    },
                )
                self.stdout.write(f"  MenuItem: {m_obj.name} ({'created' if m_created else 'updated'})")

        self.stdout.write(self.style.SUCCESS('Catalog seeding completed successfully.'))
