from utils.utils import is_candidate, is_company
from rest_framework.permissions import BasePermission

class isCompany(BasePermission):
    message = 'Apenas empresas podem acessar este recurso.'

    def has_permission(self, request, view):
        return (
            request.user
            and (request.user.is_superuser or is_company(request.user))
        )

class isCandidate(BasePermission):
    message = 'Apenas candidatos podem acessar este recurso.'

    def has_permission(self, request, view):
        return (
            request.user
            and (request.user.is_superuser or is_candidate(request.user))
        )
