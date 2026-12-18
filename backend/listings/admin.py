from django.contrib import admin

from .models import CarModel, Listing, ListingImage, Make


class ListingImageInline(admin.TabularInline):
    model = ListingImage
    extra = 1


@admin.register(Make)
class MakeAdmin(admin.ModelAdmin):
    search_fields = ["name"]


@admin.register(CarModel)
class CarModelAdmin(admin.ModelAdmin):
    list_display = ["name", "make"]
    list_filter = ["make"]
    search_fields = ["name", "make__name"]


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ["title", "owner", "make", "car_model", "year", "price", "status", "created_at"]
    list_filter = ["status", "make", "fuel", "transmission", "body_type", "condition"]
    search_fields = ["title", "owner__email"]
    inlines = [ListingImageInline]