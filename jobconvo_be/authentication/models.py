from django.contrib.auth.models import AbstractUser
from django.db import models

from utils.enums import EDUCATION_LEVELS


class User(AbstractUser):
    pass


class Candidate(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    last_education = models.CharField(max_length=100, choices=EDUCATION_LEVELS)
    salary_expectation = models.DecimalField(max_digits=10, decimal_places=2)


class Experience(models.Model):
    company_name = models.CharField(max_length=255)
    position = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name="experiences")
    current = models.BooleanField(default=False)
