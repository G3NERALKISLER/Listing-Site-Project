from rest_framework.permissions import BasePermission


class IsSeller(BasePermission):
    message = "Only sellers can post listings."

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "seller"


class IsOwner(BasePermission):
    message = "You can only modify your own listings."

    def has_object_permission(self, request, view, obj):
        return obj.owner_id == request.user.id