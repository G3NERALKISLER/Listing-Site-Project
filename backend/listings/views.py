from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .filters import ListingFilter
from .models import Listing, ListingImage, Make
from .permissions import IsOwner, IsSeller
from .serializers import ListingImageSerializer, ListingSerializer, MakeSerializer

MAX_IMAGES = 10


class MakeViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Make.objects.prefetch_related("models")
    serializer_class = MakeSerializer
    permission_classes = [AllowAny]
    pagination_class = None  # the dropdowns need the full list


class ListingViewSet(viewsets.ModelViewSet):
    serializer_class = ListingSerializer
    filterset_class = ListingFilter
    search_fields = ["title", "description", "make__name", "car_model__name", "county", "town"]
    ordering_fields = ["created_at", "price", "year", "mileage_km"]
    ordering = ["-created_at"]

    def filter_queryset(self, queryset):
        qs = super().filter_queryset(queryset)
        # Tie-breaker: without it, many cars with the same price can appear on
        # two pages or none as you page through, because their order isn't fixed.
        return qs.order_by(*qs.query.order_by, "-id")
    @property
    def paginator(self):
        if getattr(self, "action", None) == "mine":
            return None  # dashboard gets the full list
        return super().paginator

    def get_queryset(self):
        qs = Listing.objects.select_related("make", "car_model", "owner").prefetch_related("images")
        user = self.request.user
        if self.action == "mine":
            return qs.filter(owner=user)
        if self.action == "list" or not user.is_authenticated:
            return qs.filter(status=Listing.Status.ACTIVE)
        # detail/update/delete: public listings plus the user's own drafts
        return qs.filter(Q(status=Listing.Status.ACTIVE) | Q(owner=user))

    def get_permissions(self):
        if self.action == "create":
            return [IsSeller()]
        if self.action in ("update", "partial_update", "destroy"):
            return [IsAuthenticated(), IsOwner()]
        if self.action == "mine":
            return [IsAuthenticated()]
        return [AllowAny()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)  # never trust an owner sent by the client

    @action(detail=False, methods=["get"])
    def mine(self, request):
        """All of the logged-in user's listings, including drafts."""
        return self.list(request)


class ListingImageUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        listing = get_object_or_404(Listing, pk=pk, owner=request.user)
        if listing.images.count() >= MAX_IMAGES:
            return Response(
                {"detail": f"A listing can have at most {MAX_IMAGES} images."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = ListingImageSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        is_first = not listing.images.exists()
        serializer.save(listing=listing, is_primary=is_first)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ListingImageDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk, image_pk):
        image = get_object_or_404(
            ListingImage, pk=image_pk, listing_id=pk, listing__owner=request.user
        )
        listing, was_primary = image.listing, image.is_primary
        image.image.delete(save=False)  # remove the file from disk
        image.delete()
        if was_primary:  # promote another image so there is always a cover photo
            nxt = listing.images.first()
            if nxt:
                nxt.is_primary = True
                nxt.save(update_fields=["is_primary"])
        return Response(status=status.HTTP_204_NO_CONTENT)

class ListingImageDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk, image_pk):
        image = get_object_or_404(
            ListingImage, pk=image_pk, listing_id=pk, listing__owner=request.user
        )
        listing, was_primary = image.listing, image.is_primary
        if listing.status == Listing.Status.ACTIVE and listing.images.count() <= 1:
            return Response(
                {"detail": "An active listing needs at least one photo. Add another before deleting this one."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        image.image.delete(save=False)
        image.delete()
        if was_primary:
            nxt = listing.images.first()
            if nxt:
                nxt.is_primary = True
                nxt.save(update_fields=["is_primary"])
        return Response(status=status.HTTP_204_NO_CONTENT)

