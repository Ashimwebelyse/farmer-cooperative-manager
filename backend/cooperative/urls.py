
from django.urls import path

from .views import (
    MemberListView,
    MemberDetailView,
    ContributionListView,
    ContributionCreateView,
    ContributionDetailView,
    MeView,
    TreasurerTestView,
    MonthlyAnalyticsView,
    MemberStatementView,
)

urlpatterns = [
    path("members/", MemberListView.as_view(), name="member-list"),
    path("members/<int:pk>/", MemberDetailView.as_view(), name="member-detail"),

    path("contributions/", ContributionListView.as_view(), name="contribution-list"),
    path("contributions/create/", ContributionCreateView.as_view(), name="contribution-create"),
    path("contributions/<int:pk>/", ContributionDetailView.as_view(), name="contribution-detail"),

    path("analytics/monthly/", MonthlyAnalyticsView.as_view(), name="monthly-analytics"),

    path("member/statement/", MemberStatementView.as_view(), name="member-statement"),

    path("me/", MeView.as_view(), name="me"),
    path("tresasurer-test/", TreasurerTestView.as_view(), name="treasurer-test"),
]
