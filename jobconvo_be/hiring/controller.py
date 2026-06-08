from datetime import datetime

from django.db.models import Count, Q

from hiring.models import Application, JobPosting
from utils.enums import JobPostingStatus


def get_limit_and_offset(page: int, page_size: int):

    offset = (int(page) - 1) * int(page_size)
    limit = offset + int(page_size)

    return limit, offset


def set_company_charts_data(months: list[datetime], months_str: list[str], company_id: int) -> dict:
    response = []

    for i, month in enumerate(months):
        postings_data = JobPosting.objects.filter(created_at__month=month.month, created_at__year=month.year, company_id=company_id).aggregate(
            open_postings=Count("id", filter=Q(status=JobPostingStatus.OPEN.value)),
            concluded_postings=Count("id", filter=Q(status=JobPostingStatus.CONCLUDED.value)),
            canceled_postings=Count("id", filter=Q(status=JobPostingStatus.CANCELED.value)),
        )

        candidates_data = Application.objects.filter(
            application_date__month=month.month, application_date__year=month.year, job_posting__company_id=company_id
        ).aggregate(
            total_applications=Count("id"),
        )

        response.append(
            {
                "month": months_str[i],
                "open_postings": postings_data["open_postings"],
                "concluded_postings": postings_data["concluded_postings"],
                "canceled_postings": postings_data["canceled_postings"],
                "total_applications": candidates_data["total_applications"],
            }
        )

    return response


def set_candidate_charts_data(months: list[datetime], months_str: list[str], user_id: int) -> dict:
    response = []

    for i, month in enumerate(months):
        applications_data = Application.objects.filter(
            application_date__month=month.month, application_date__year=month.year, candidate__user_id=user_id
        ).aggregate(
            total_applications=Count("job_posting__id", distinct=True),
            open_applications=Count("job_posting__id", filter=Q(job_posting__status=JobPostingStatus.OPEN.value), distinct=True),
            concluded_applications=Count("job_posting__id", filter=Q(job_posting__status=JobPostingStatus.CONCLUDED.value), distinct=True),
            canceled_applications=Count("job_posting__id", filter=Q(job_posting__status=JobPostingStatus.CANCELED.value), distinct=True),
        )

        response.append(
            {
                "month": months_str[i],
                "total_applications": applications_data["total_applications"],
                "open_applications": applications_data["open_applications"],
                "concluded_applications": applications_data["concluded_applications"],
                "canceled_applications": applications_data["canceled_applications"],
            }
        )

    return response
