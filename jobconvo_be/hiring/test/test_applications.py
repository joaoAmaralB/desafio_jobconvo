import pytest
from rest_framework.test import APIClient

from authentication.models import Candidate, User
from hiring.models import Application, JobPosting
from utils.enums import JobPostingStatus


@pytest.fixture
def job_posting(company):
    return JobPosting.objects.create(
        company=company,
        title="Senior Python Developer",
        requisites="Django, DRF and PostgreSQL",
        required_education="Ensino Superior",
        salary_range="Acima de R$ 3.000,00",
    )


@pytest.fixture
def application(candidate, job_posting):
    return Application.objects.create(candidate=candidate.candidate, job_posting=job_posting)


@pytest.fixture
def other_company(company_group):
    user = User.objects.create_user(
        username="othercompany@example.com",
        email="othercompany@example.com",
        password="testpassword",
        first_name="Other Company",
    )
    user.groups.add(company_group)
    return user


@pytest.fixture
def other_candidate(candidate_group):
    user = User.objects.create_user(
        username="othercandidate@example.com",
        email="othercandidate@example.com",
        password="testpassword",
    )
    user.groups.add(candidate_group)
    Candidate.objects.create(
        user=user,
        last_education="Ensino Superior",
        salary_expectation=2500,
    )
    return user


@pytest.fixture
def other_candidate_client(other_candidate):
    client = APIClient()
    client.force_authenticate(user=other_candidate)
    return client


@pytest.mark.django_db
def test_candidate_can_apply_to_open_job_posting(candidate_client, job_posting, candidate):
    response = candidate_client.post("/api/hiring/applications/", {"job_posting_id": job_posting.id})

    assert response.status_code == 201
    assert Application.objects.filter(candidate=candidate.candidate, job_posting=job_posting).exists()


@pytest.mark.django_db
def test_candidate_cannot_apply_without_job_posting_id(candidate_client):
    response = candidate_client.post("/api/hiring/applications/", {})

    assert response.status_code == 400


@pytest.mark.django_db
def test_candidate_cannot_apply_to_canceled_job_posting(candidate_client, job_posting):
    job_posting.status = JobPostingStatus.CANCELED.value
    job_posting.save(update_fields=["status"])

    response = candidate_client.post("/api/hiring/applications/", {"job_posting_id": job_posting.id})

    assert response.status_code == 400


@pytest.mark.django_db
def test_candidate_can_list_own_applications(candidate_client, application):
    response = candidate_client.get("/api/hiring/applications/")

    assert response.status_code == 200
    assert response.data["pagination"]["total_items"] == 1
    assert response.data["results"][0]["id"] == application.id


@pytest.mark.django_db
def test_candidate_does_not_list_other_candidate_applications(candidate_client, application, job_posting, other_candidate):
    Application.objects.create(candidate=other_candidate.candidate, job_posting=job_posting)

    response = candidate_client.get("/api/hiring/applications/")

    assert response.status_code == 200
    assert response.data["pagination"]["total_items"] == 1
    assert response.data["results"][0]["id"] == application.id


@pytest.mark.django_db
def test_company_can_list_applications_for_job_posting(company_client, application, job_posting):
    response = company_client.get(f"/api/hiring/postings/{job_posting.id}/applications/")

    assert response.status_code == 200
    assert response.data["pagination"]["total_items"] == 1
    assert response.data["results"][0]["id"] == application.id
    assert response.data["results"][0]["candidate_email"] == application.candidate.user.email


@pytest.mark.django_db
def test_application_fit_counts_salary_expectation_equal_to_job_salary_range(company_client, company, candidate):
    candidate.candidate.last_education = "Tecnólogo"
    candidate.candidate.salary_expectation = 1000
    candidate.candidate.save(update_fields=["last_education", "salary_expectation"])
    posting = JobPosting.objects.create(
        company=company,
        title="Tecnólogo Python",
        requisites="Python",
        required_education="Tecnólogo",
        salary_range="Até R$ 1.000,00",
    )
    application = Application.objects.create(candidate=candidate.candidate, job_posting=posting)

    response = company_client.get(f"/api/hiring/postings/{posting.id}/applications/")

    assert response.status_code == 200
    assert response.data["results"][0]["id"] == application.id
    assert response.data["results"][0]["fit"] == 2


@pytest.mark.django_db
def test_company_cannot_list_applications_for_other_company_job_posting(company_client, other_company, other_candidate):
    other_posting = JobPosting.objects.create(
        company=other_company,
        title="Other Company Job",
        requisites="Python",
        required_education="Ensino Superior",
        salary_range="Acima de R$ 3.000,00",
    )
    Application.objects.create(candidate=other_candidate.candidate, job_posting=other_posting)

    response = company_client.get(f"/api/hiring/postings/{other_posting.id}/applications/")

    assert response.status_code == 404


@pytest.mark.django_db
def test_candidate_cannot_list_all_applications_for_job_posting(candidate_client, application, job_posting):
    response = candidate_client.get(f"/api/hiring/postings/{job_posting.id}/applications/")

    assert response.status_code == 404


@pytest.mark.django_db
def test_company_can_get_application_from_own_job_posting(company_client, application):
    response = company_client.get(f"/api/hiring/applications/{application.id}/")

    assert response.status_code == 200
    assert response.data["applications"][0]["id"] == application.id


@pytest.mark.django_db
def test_company_cannot_get_application_from_other_company_job_posting(company_client, other_company, other_candidate):
    other_posting = JobPosting.objects.create(
        company=other_company,
        title="Other Company Job",
        requisites="Python",
        required_education="Ensino Superior",
        salary_range="Acima de R$ 3.000,00",
    )
    other_application = Application.objects.create(candidate=other_candidate.candidate, job_posting=other_posting)

    response = company_client.get(f"/api/hiring/applications/{other_application.id}/")

    assert response.status_code == 404


@pytest.mark.django_db
def test_candidate_can_delete_own_application(candidate_client, application):
    response = candidate_client.delete(f"/api/hiring/applications/{application.id}/")

    assert response.status_code == 200
    assert not Application.objects.filter(id=application.id).exists()


@pytest.mark.django_db
def test_candidate_cannot_delete_other_candidate_application(candidate_client, other_candidate, job_posting):
    other_application = Application.objects.create(candidate=other_candidate.candidate, job_posting=job_posting)

    response = candidate_client.delete(f"/api/hiring/applications/{other_application.id}/")

    assert response.status_code == 404
    assert Application.objects.filter(id=other_application.id).exists()
