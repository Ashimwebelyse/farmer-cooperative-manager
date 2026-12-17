
from types import SimpleNamespace

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Member, Contribution


class FarmerCooperativeTests(APITestCase):

    def setUp(self):
        # Create a test member
        self.member = Member.objects.create(
            name="Test Farmer",
            phone="0780000000",
            share=50000
        )

        # Create test users with different roles
        self.treasurer = SimpleNamespace(
            is_authenticated=True,
            role="treasurer"
        )

        self.cooperative_member = SimpleNamespace(
            is_authenticated=True,
            role="member"
        )

        self.client.force_authenticate(user=self.treasurer)

    # Test 1: Treasurer successfully records a contribution
    def test_treasurer_can_create_contribution(self):
        response = self.client.post(
            "/api/contributions/create/",
            {
                "member": self.member.id,
                "amount": 15000,
                "month": "2026-12"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Contribution.objects.count(), 1)

    # Test 2: Reject a contribution below 10,000 RWF
    def test_reject_contribution_below_minimum(self):
        response = self.client.post(
            "/api/contributions/create/",
            {
                "member": self.member.id,
                "amount": 5000,
                "month": "2026-12"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Contribution.objects.count(), 0)

    # Test 3: Reject duplicate contributions for the same month
    def test_reject_duplicate_monthly_contribution(self):
        Contribution.objects.create(
            member=self.member,
            amount=10000,
            month="2026-12"
        )

        response = self.client.post(
            "/api/contributions/create/",
            {
                "member": self.member.id,
                "amount": 15000,
                "month": "2026-12"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Contribution.objects.count(), 1)

    # Test 4: A member cannot access Treasurer-only endpoints
    def test_member_cannot_access_treasurer_endpoint(self):
        self.client.force_authenticate(user=self.cooperative_member)

        response = self.client.get("/api/members/")

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    # Test 5: An unauthenticated user cannot access protected endpoints
    def test_unauthenticated_user_cannot_access_members(self):
        self.client.force_authenticate(user=None)

        response = self.client.get("/api/members/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
