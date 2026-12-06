from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import (
    AgentListView,
    CategoryListView,
    MetricsReportsView,
    MetricsSummaryView,
    TicketViewSet,
)

router = SimpleRouter()
router.register("tickets", TicketViewSet, basename="ticket")

urlpatterns = [
    path("metrics/summary/", MetricsSummaryView.as_view(), name="metrics-summary"),
    path("metrics/reports/", MetricsReportsView.as_view(), name="metrics-reports"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("agents/", AgentListView.as_view(), name="agent-list"),
    *router.urls,
]
