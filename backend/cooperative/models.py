
from django.db import models
from django.db.models import Q


class Member(models.Model):
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=20)
    share = models.DecimalField(max_digits=12, decimal_places=2)
    user_id = models.UUIDField(null=True, blank=True, unique=True)

    class Meta:
        db_table = "members"

    def __str__(self):
        return self.name


class Contribution(models.Model):
    member = models.ForeignKey(
        Member,
        on_delete=models.CASCADE,
        related_name="contributions"
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    month = models.CharField(max_length=7)

    class Meta:
        db_table = "contributions"
        constraints = [
            models.UniqueConstraint(
                fields=["member", "month"],
                name="unique_member_month_contribution"
            ),
            models.CheckConstraint(
                condition=Q(amount__gt=0),
                name="contribution_amount_positive"
            ),
        ]

    def __str__(self):
        return f"{self.member.name} - {self.month}"
