from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


class Make(models.Model):
    name = models.CharField(max_length=50, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class CarModel(models.Model):
    make = models.ForeignKey(Make, on_delete=models.CASCADE, related_name="models")
    name = models.CharField(max_length=50)

    class Meta:
        ordering = ["make__name", "name"]
        constraints = [
            models.UniqueConstraint(fields=["make", "name"], name="unique_model_per_make"),
        ]

    def __str__(self):
        return f"{self.make.name} {self.name}"


class Listing(models.Model):
    class Fuel(models.TextChoices):
        PETROL = "petrol", "Petrol"
        DIESEL = "diesel", "Diesel"
        HYBRID = "hybrid", "Hybrid"
        ELECTRIC = "electric", "Electric"

    class Transmission(models.TextChoices):
        AUTOMATIC = "automatic", "Automatic"
        MANUAL = "manual", "Manual"

    class BodyType(models.TextChoices):
        SEDAN = "sedan", "Sedan"
        SUV = "suv", "SUV"
        HATCHBACK = "hatchback", "Hatchback"
        WAGON = "wagon", "Station wagon"
        PICKUP = "pickup", "Pickup"
        VAN = "van", "Van / Minibus"
        COUPE = "coupe", "Coupe"
        OTHER = "other", "Other"

    class Condition(models.TextChoices):
        NEW = "new", "New"
        USED = "used", "Kenyan used"
        IMPORTED = "imported", "Foreign used"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        ACTIVE = "active", "Active"
        SOLD = "sold", "Sold"
        EXPIRED = "expired", "Expired"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="listings"
    )
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    price = models.PositiveIntegerField(help_text="Price in KES")

    make = models.ForeignKey(Make, on_delete=models.PROTECT, related_name="listings")
    car_model = models.ForeignKey(CarModel, on_delete=models.PROTECT, related_name="listings")
    year = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1980), MaxValueValidator(timezone.now().year + 1)]
    )
    mileage_km = models.PositiveIntegerField(default=0)
    fuel = models.CharField(max_length=10, choices=Fuel.choices)
    transmission = models.CharField(max_length=10, choices=Transmission.choices)
    body_type = models.CharField(max_length=10, choices=BodyType.choices)
    condition = models.CharField(max_length=10, choices=Condition.choices, default=Condition.USED)

    county = models.CharField(max_length=50)
    town = models.CharField(max_length=50, blank=True)

    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "-created_at"]),
            models.Index(fields=["status", "price"]),
            models.Index(fields=["status", "year"]),
            models.Index(fields=["make", "car_model"]),
        ]

    def __str__(self):
        return self.title

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.car_model_id and self.make_id and self.car_model.make_id != self.make_id:
            raise ValidationError("The selected model does not belong to the selected make.")


class ListingImage(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="listings/%Y/%m/")
    is_primary = models.BooleanField(default=False)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["-is_primary", "order", "id"]

    def __str__(self):
        return f"Image for {self.listing_id}"