from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import ListingImageDeleteView, ListingImageUploadView, ListingViewSet, MakeViewSet

router = DefaultRouter()
router.register("listings", ListingViewSet, basename="listing")
router.register("makes", MakeViewSet, basename="make")

urlpatterns = [
    path("listings/<int:pk>/images/", ListingImageUploadView.as_view()),
    path("listings/<int:pk>/images/<int:image_pk>/", ListingImageDeleteView.as_view()),
] + router.urls