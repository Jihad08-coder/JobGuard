from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("api/analyze", views.analyze_text, name="analyze"),
    path("healthz", views.health, name="health"),
]
