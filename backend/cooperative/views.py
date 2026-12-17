
from django.db.models import Sum
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, BasePermission
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import NotFound

from .models import Member, Contribution
from .serializers import MemberSerializer, ContributionSerializer


class IsTreasurer(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "treasurer"
        )


# MEMBERS

class MemberListView(generics.ListCreateAPIView):
    queryset = Member.objects.all().order_by("id")
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated, IsTreasurer]


class MemberDetailView(generics.RetrieveUpdateAPIView):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated, IsTreasurer]


# CONTRIBUTIONS

class ContributionListView(generics.ListAPIView):
    queryset = Contribution.objects.select_related("member").all().order_by("id")
    serializer_class = ContributionSerializer
    permission_classes = [IsAuthenticated, IsTreasurer]


class ContributionCreateView(generics.CreateAPIView):
    queryset = Contribution.objects.all()
    serializer_class = ContributionSerializer
    permission_classes = [IsAuthenticated, IsTreasurer]


class ContributionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Contribution.objects.all()
    serializer_class = ContributionSerializer
    permission_classes = [IsAuthenticated, IsTreasurer]


# AUTHENTICATION

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "email": request.user.email,
            "full_name": request.user.full_name,
            "role": request.user.role,
        })


class TreasurerTestView(APIView):
    permission_classes = [IsAuthenticated, IsTreasurer]

    def get(self, request):
        return Response({
            "message": "Treasurer access granted.",
            "role": request.user.role,
        })


# MONTHLY ANALYTICS

class MonthlyAnalyticsView(APIView):
    permission_classes = [IsAuthenticated, IsTreasurer]

    def get(self, request):
        monthly_totals = (
            Contribution.objects
            .values("month")
            .annotate(total=Sum("amount"))
            .order_by("month")
        )

        return Response(monthly_totals)


# MEMBER STATEMENT

class MemberStatementView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        member = Member.objects.filter(
            user_id=request.user.id
        ).first()

        if not member:
            raise NotFound(
                "Your account is not linked to a cooperative member record. "
                "Please contact the treasurer."
            )

        current_year = timezone.localdate().year

        contributions = Contribution.objects.filter(
            member=member
        ).order_by("month")

        yearly_total = contributions.filter(
            month__startswith=f"{current_year}-"
        ).aggregate(total=Sum("amount"))["total"] or 0

        yearly_target = 120000

        progress = min(
            float(yearly_total) / yearly_target * 100,
            100
        )

        return Response({
            "member": MemberSerializer(member).data,
            "contributions": ContributionSerializer(
                contributions, many=True
            ).data,
            "year": current_year,
            "yearly_total": yearly_total,
            "yearly_target": yearly_target,
            "progress_percentage": round(progress, 2),
        })
