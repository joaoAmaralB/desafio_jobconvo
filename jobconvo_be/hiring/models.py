from django.db import models
from django.conf import settings

from utils.enums import EDUCATION_LEVELS, SALARY_RANGES, JobPostingStatus
from authentication.models import Candidate


class JobPosting(models.Model):
    title = models.CharField(max_length=255)
    requisites = models.TextField()
    company = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='job_postings')
    required_education = models.CharField(max_length=255, choices=EDUCATION_LEVELS)
    salary_range = models.CharField(max_length=255, choices=SALARY_RANGES)
    status = models.CharField(max_length=255, choices=[(status.value, status.name) for status in JobPostingStatus], default=JobPostingStatus.OPEN.value)
    created_at = models.DateTimeField(auto_now_add=True)

    def __repr__(self):
        return f"{self.title} na empresa {self.company.username}"
    
    def __str__(self):
        return self.__repr__()

class Application(models.Model):
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='applications')
    job_posting = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name='applications')
    application_date = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['candidate', 'job_posting'], name='unique_application')
        ]
