from django.db.models import BooleanField, Count, Exists, F, OuterRef, Value
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from authentication.controller import isCandidate, isCompany
from authentication.models import Candidate
from hiring.controller import get_limit_and_offset, set_candidate_charts_data, set_company_charts_data
from hiring.models import Application, JobPosting
from hiring.serializers import PostJobPostingSerializer, PutJobPostingSerializer
from utils.enums import EDUCATION_WEIGHTS, SALARY_WEIGHTS, JobPostingStatus
from utils.utils import get_months, get_months_competencia, get_months_str, get_salary_expectation_weight, is_candidate, is_company


class PostingView(APIView):
    def get_permissions(self):
        permission_classes = [IsAuthenticated, isCompany] if self.request.method in ["POST", "PUT", "DELETE"] else [IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get(self, request, posting_id=None):
        user = request.user

        if posting_id:
            posting = (
                JobPosting.objects.select_related("company")
                .filter(id=posting_id)
                .values("id", "title", "requisites", "required_education", "salary_range", "company__first_name", "status")
                .first()
            )

            if not posting:
                return Response({"message": "Vaga não encontrada."}, status=status.HTTP_404_NOT_FOUND)

            response = {
                "posting": posting,
            }

            return Response(response, status=status.HTTP_200_OK)

        page = request.GET.get("page", 1)
        page_size = request.GET.get("page_size", 25)

        limit, offset = get_limit_and_offset(int(page), int(page_size))

        if user.groups.filter(name="company").exists():
            postings_query = (
                JobPosting.objects.select_related("company")
                .filter(company_id=user.id)
                .annotate(has_applied=Value(False, output_field=BooleanField()))
                .order_by("-created_at")
            )
        elif user.groups.filter(name="candidate").exists():
            postings_query = (
                JobPosting.objects.select_related("company")
                .order_by("-created_at")
                .annotate(
                    has_applied=Exists(
                        Application.objects.filter(
                            candidate__user_id=user.id,
                            job_posting_id=OuterRef("id"),
                        )
                    )
                )
            )

        total_items = postings_query.count()
        postings = postings_query[offset:limit]

        results = postings.values("id", "title", "requisites", "required_education", "salary_range", "company__first_name", "status", "has_applied")

        response = {"results": results, "pagination": {"page": int(page), "page_size": int(page_size), "total_items": total_items}}

        return Response(response, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = PostJobPostingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        serialized_data = serializer.validated_data

        JobPosting.objects.create(
            title=serialized_data["title"],
            requisites=serialized_data["requisites"],
            required_education=serialized_data["required_education"],
            salary_range=serialized_data["salary_range"],
            company_id=request.user.id,
        )

        return Response({"message": "Vaga criada com sucesso!"}, status=status.HTTP_201_CREATED)

    def put(self, request, posting_id):
        serializer = PutJobPostingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        serialized_data = serializer.validated_data

        if not posting_id:
            return Response({"message": "ID da vaga é obrigatório para atualização."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            posting = JobPosting.objects.get(id=posting_id, company_id=request.user.id)
        except JobPosting.DoesNotExist:
            return Response({"message": "Vaga não encontrada."}, status=status.HTTP_404_NOT_FOUND)

        dirty_fields = serialized_data.get("dirty_fields", [])

        for field, value in dirty_fields.items():
            if field in [f.name for f in JobPosting._meta.fields]:
                setattr(posting, field, value)

        posting.save()

        return Response({"message": "Vaga atualizada com sucesso!"}, status=status.HTTP_200_OK)

    def delete(self, request, posting_id):
        if not posting_id:
            return Response({"message": "ID da vaga é obrigatório para exclusão."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            posting = JobPosting.objects.get(id=posting_id, company_id=request.user.id)
            posting.status = JobPostingStatus.CANCELED.value
            posting.save()
            return Response({"message": "Vaga excluída com sucesso!"}, status=status.HTTP_200_OK)
        except JobPosting.DoesNotExist:
            return Response({"message": "Vaga não encontrada."}, status=status.HTTP_404_NOT_FOUND)


class ApplicationView(APIView):
    def get_permissions(self):
        permission_classes = [IsAuthenticated, isCandidate] if self.request.method in ["POST", "DELETE"] else [IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get(self, request, application_id=None, posting_id=None):

        if application_id:
            applications_query = Application.objects.select_related("candidate", "job_posting").filter(id=application_id)

            if is_company(request.user):
                applications_query = applications_query.filter(job_posting__company_id=request.user.id)
            elif is_candidate(request.user):
                applications_query = applications_query.filter(candidate__user_id=request.user.id)

            applications = applications_query.values("id", "application_date", "job_posting__title", "job_posting__company__first_name")

            if not applications.exists():
                return Response({"message": "Candidatura não encontrada."}, status=status.HTTP_404_NOT_FOUND)

            return Response({"applications": applications}, status=status.HTTP_200_OK)
        if posting_id:
            posting = (
                JobPosting.objects.filter(id=posting_id, company_id=request.user.id)
                .values(
                    "required_education",
                    "salary_range",
                )
                .first()
            )

            if not posting:
                return Response({"message": "Vaga não encontrada."}, status=status.HTTP_404_NOT_FOUND)

            page = request.GET.get("page", 1)
            page_size = request.GET.get("page_size", 25)

            limit, offset = get_limit_and_offset(int(page), int(page_size))

            applications_query = (
                Application.objects.select_related("candidate", "job_posting")
                .filter(job_posting_id=posting_id)
                .annotate(
                    candidate_email=F("candidate__user__email"),
                    num_experiences=Count("candidate__experiences", distinct=True),
                    last_education=F("candidate__last_education"),
                    salary_expectation=F("candidate__salary_expectation"),
                )
                .order_by("-application_date")
            )

            total_items = applications_query.count()
            applications = applications_query[offset:limit].values(
                "id", "application_date", "candidate_email", "num_experiences", "last_education", "salary_expectation", "candidate_id"
            )

            applications_with_weights = [
                {
                    **application,
                    "fit": int(SALARY_WEIGHTS.get(posting["salary_range"], 0) >= get_salary_expectation_weight(application["salary_expectation"]))
                    + int(EDUCATION_WEIGHTS.get(application["last_education"], 0) >= EDUCATION_WEIGHTS.get(posting["required_education"], 0)),
                }
                for application in applications
            ]

            response = {
                "results": sorted(applications_with_weights, key=lambda x: x["fit"], reverse=True),
                "pagination": {"page": int(page), "page_size": int(page_size), "total_items": total_items},
            }

            return Response(response, status=status.HTTP_200_OK)
        page = request.GET.get("page", 1)
        page_size = request.GET.get("page_size", 25)

        limit, offset = get_limit_and_offset(int(page), int(page_size))

        applications_query = (
            Application.objects.select_related("candidate", "job_posting").filter(candidate__user_id=request.user.id).order_by("-application_date")
        )

        total_items = applications_query.count()
        applications = applications_query[offset:limit].values("id", "application_date", "job_posting__title", "job_posting__company__first_name")

        response = {"results": applications, "pagination": {"page": int(page), "page_size": int(page_size), "total_items": total_items}}

        return Response(response, status=status.HTTP_200_OK)

    def post(self, request):
        job_posting_id = request.data.get("job_posting_id")

        if not job_posting_id:
            return Response({"message": "ID da vaga é obrigatório para se candidatar."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job_posting = JobPosting.objects.get(id=job_posting_id)
        except JobPosting.DoesNotExist:
            return Response({"message": "Vaga não encontrada."}, status=status.HTTP_404_NOT_FOUND)

        if job_posting.status != JobPostingStatus.OPEN.value:
            return Response({"message": "Não é possível se candidatar a uma vaga que não está aberta."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            candidate = Candidate.objects.get(user=request.user)
        except Candidate.DoesNotExist:
            return Response({"message": "Candidato não encontrado."}, status=status.HTTP_404_NOT_FOUND)

        Application.objects.create(candidate=candidate, job_posting=job_posting)

        return Response({"message": "Candidatura realizada com sucesso!"}, status=status.HTTP_201_CREATED)

    def delete(self, request, application_id=None):
        if not application_id:
            return Response({"message": "ID da candidatura é obrigatório para exclusão."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            application = Application.objects.get(id=application_id, candidate__user_id=request.user.id)
            application.delete()
            return Response({"message": "Candidatura excluída com sucesso!"}, status=status.HTTP_200_OK)
        except Application.DoesNotExist:
            return Response({"message": "Candidatura não encontrada."}, status=status.HTTP_404_NOT_FOUND)


class ReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        months = request.GET.getlist("months[]")

        months = get_months(months) if months else get_months_competencia(request.user)
        months_str = get_months_str(months)

        if is_company(request.user):
            response = set_company_charts_data(months, months_str, request.user.id)
        elif is_candidate(request.user):
            response = set_candidate_charts_data(months, months_str, request.user.id)

        response = {"charts_data": response, "months": months_str}

        return Response(response, status=status.HTTP_200_OK)
