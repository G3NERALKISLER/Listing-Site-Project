from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import CarModel, Listing, ListingImage, Make

User = get_user_model()
MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


class CarModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = CarModel
        fields = ["id", "name"]


class MakeSerializer(serializers.ModelSerializer):
    models = CarModelSerializer(many=True, read_only=True)

    class Meta:
        model = Make
        fields = ["id", "name", "models"]


class SellerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "first_name", "phone"]


class ListingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ListingImage
        fields = ["id", "image", "is_primary", "order"]
        read_only_fields = ["is_primary", "order"]

    def validate_image(self, value):
        if value.size > MAX_IMAGE_SIZE:
            raise serializers.ValidationError("Image must be 5 MB or smaller.")
        return value


class ListingSerializer(serializers.ModelSerializer):
    images = ListingImageSerializer(many=True, read_only=True)
    seller = SellerSerializer(source="owner", read_only=True)
    make_name = serializers.CharField(source="make.name", read_only=True)
    model_name = serializers.CharField(source="car_model.name", read_only=True)

    class Meta:
        model = Listing
        fields = [
            "id", "title", "description", "price",
            "make", "make_name", "car_model", "model_name",
            "year", "mileage_km", "fuel", "transmission", "body_type", "condition",
            "county", "town", "status",
            "seller", "images", "created_at", "updated_at",
        ]
        read_only_fields = ["created_at", "updated_at"]
        extra_kwargs = {"price": {"min_value": 1}}

    def validate(self, attrs):
        # On partial updates, fall back to the values already stored
        make = attrs.get("make", getattr(self.instance, "make", None))
        car_model = attrs.get("car_model", getattr(self.instance, "car_model", None))
        if make and car_model and car_model.make_id != make.id:
            raise serializers.ValidationError(
                {"car_model": "This model does not belong to the selected make."}
            )

        # Publishing rules: images are uploaded after creation, so a new
        # listing starts as a draft and can only go live once it has photos.
        if attrs.get("status") == Listing.Status.ACTIVE:
            if self.instance is None or not self.instance.images.exists():
                raise serializers.ValidationError(
                    {"status": "Upload at least one image before publishing."}
                )
        return attrs