
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import Order, OrderItem
from products.models import Product
from restaurants.models import MenuItem


class OrderItemSerializer(serializers.ModelSerializer):

    product = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(),
        required=False,
        allow_null=True
    )

    menu_item = serializers.PrimaryKeyRelatedField(
        queryset=MenuItem.objects.all(),
        required=False,
        allow_null=True
    )

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    menu_item_name = serializers.CharField(
        source="menu_item.name",
        read_only=True
    )

    quantity = serializers.IntegerField(min_value=1)

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "menu_item",
            "product_name",
            "menu_item_name",
            "quantity",
            "price"
        ]
        read_only_fields = ["id", "price"]

    def validate(self, attrs):
        product = attrs.get("product")
        menu_item = attrs.get("menu_item")

        if (product is None) == (menu_item is None):
            raise serializers.ValidationError(
                "Choose exactly one product or menu item."
            )

        return attrs


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        allow_empty=False
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "total_amount",
            "delivery_address",
            "phone",
            "status",
            "payment_method",
            "items",
            "created_at"
        ]

        read_only_fields = [
            "id",
            "customer",
            "total_amount",
            "status",
            "payment_method",
            "created_at"
        ]

    def validate_items(self, items):
        seen_items = set()

        for item in items:
            product = item.get("product")
            menu_item = item.get("menu_item")

            if product is not None:
                key = ("product", product.pk)
            else:
                key = ("menu_item", menu_item.pk)

            if key in seen_items:
                raise serializers.ValidationError(
                    "The same item cannot appear twice in one order. "
                    "Increase its quantity instead."
                )

            seen_items.add(key)

        return items

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop("items")

        total = Decimal("0.00")
        prepared_items = []

        if not items_data:
            raise serializers.ValidationError({
                "items": "An order must contain at least one item."
            })

        for item in items_data:

            product = item.get("product")
            menu_item = item.get("menu_item")
            quantity = item["quantity"]

            if quantity < 1:
                raise serializers.ValidationError({
                    "quantity": "Quantity must be at least 1."
                })

            # PRODUCT ORDER
            if product is not None:

                try:
                    product = Product.objects.select_for_update().get(
                        pk=product.pk
                    )
                except Product.DoesNotExist:
                    raise serializers.ValidationError({
                        "items": "The selected product no longer exists."
                    })

                if not product.is_available:
                    raise serializers.ValidationError(
                        f"{product.name} is currently unavailable."
                    )

                if product.stock < quantity:
                    raise serializers.ValidationError(
                        f"Insufficient stock for {product.name}. "
                        f"Available stock: {product.stock}."
                    )

                price = product.price

                # Deduct stock inside the transaction.
                product.stock -= quantity

                product.save(
                    update_fields=["stock"]
                )

                menu_item = None

            # RESTAURANT FOOD ORDER
            else:

                try:
                    menu_item = (
                        MenuItem.objects
                        .select_for_update()
                        .select_related("restaurant")
                        .get(pk=menu_item.pk)
                    )
                except MenuItem.DoesNotExist:
                    raise serializers.ValidationError({
                        "items": "The selected menu item no longer exists."
                    })

                if not menu_item.is_available:
                    raise serializers.ValidationError(
                        f"{menu_item.name} is currently unavailable."
                    )

                if not menu_item.restaurant.is_open:
                    raise serializers.ValidationError(
                        f"{menu_item.restaurant.name} is currently closed."
                    )

                price = menu_item.price
                product = None

            # Calculate price using database values.
            total += price * quantity

            prepared_items.append({
                "product": product,
                "menu_item": menu_item,
                "quantity": quantity,
                "price": price
            })

        # Create order only after all items pass validation.
        order = Order.objects.create(
            customer=self.context["request"].user,
            total_amount=total,
            payment_method="Cash on Delivery",
            **validated_data
        )

        # Save order items.
        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                product=item["product"],
                menu_item=item["menu_item"],
                quantity=item["quantity"],
                price=item["price"]
            )
            for item in prepared_items
        ])

        return order

class AdminOrderSerializer(serializers.ModelSerializer):
    customer_username = serializers.CharField(
        source="customer.username",
        read_only=True
    )

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True
    )

    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "customer",
            "customer_username",
            "customer_email",
            "total_amount",
            "delivery_address",
            "phone",
            "status",
            "payment_method",
            "items",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "customer",
            "customer_username",
            "customer_email",
            "total_amount",
            "delivery_address",
            "phone",
            "payment_method",
            "items",
            "created_at",
        ]
