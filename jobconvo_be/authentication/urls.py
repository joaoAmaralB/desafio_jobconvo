from django.urls import path

from authentication.views import ForgotPasswordView, LoginView, MeView, ProfileView, RegisterView, ExperienceView


urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('me/', MeView.as_view(), name='me'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('experiences/', ExperienceView.as_view(), name='experiences'),
]
