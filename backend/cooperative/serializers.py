
import re

from rest_framework import serializers
from .models import Member, Contribution


class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = ["id", "name", "phone", "share", "user_id"]


class ContributionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contribution
        fields = ["id", "member", "amount", "month"]
        validators = []
        
    def validate(self, data):
        member = data.get(
            "member",
            self.instance.member if self.instance else None
        )
        month = data.get(
            "month",
            self.instance.month if self.instance else None
        )
        amount = data.get(
            "amount",
            self.instance.amount if self.instance else None
        )

        if amount is not None and amount < 10000:
            raise serializers.ValidationError({
                "amount": "The minimum contribution is 10,000 RWF."
            })

        if month and not re.fullmatch(
            r"\d{4}-(0[1-9]|1[0-2])", month
        ):
            raise serializers.ValidationError({
                "month": "Use YYYY-MM format, for example 2026-11."
            })

        if member and month:
            existing = Contribution.objects.filter(
                member=member,
                month=month
            )

            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)

            if existing.exists():
                raise serializers.ValidationError({
                    "month": "This member already has a contribution for this month."
                })

        return data
