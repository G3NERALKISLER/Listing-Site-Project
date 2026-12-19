import django_filters as filters

from .models import Listing


class ListingFilter(filters.FilterSet):
    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")
    min_year = filters.NumberFilter(field_name="year", lookup_expr="gte")
    max_year = filters.NumberFilter(field_name="year", lookup_expr="lte")
    max_mileage = filters.NumberFilter(field_name="mileage_km", lookup_expr="lte")
    county = filters.CharFilter(field_name="county", lookup_expr="iexact")

    class Meta:
        model = Listing
        fields = ["make", "car_model", "fuel", "transmission", "body_type", "condition"]