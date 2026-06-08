import pytest

from authentication.models import User
from hiring.models import JobPosting
from utils.enums import JobPostingStatus


def posting_payload():
    return {
        "title": "Senior Python Developer",
        "requisites": "Django, DRF and PostgreSQL",
        "required_education": "Ensino Superior",
        "salary_range": "Acima de R$ 3.000,00",
    }


@pytest.fixture
def job_posting(company):
    return JobPosting.objects.create(company=company, **posting_payload())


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


@pytest.mark.django_db
def test_company_can_create_job_posting(company_client):
    response = company_client.post("/api/hiring/postings/", posting_payload())

    assert response.status_code == 201
    assert JobPosting.objects.filter(title="Senior Python Developer").exists()


@pytest.mark.django_db
def test_candidate_can_list_job_postings(candidate_client, job_posting):
    response = candidate_client.get("/api/hiring/postings/")

    assert response.status_code == 200
    assert response.data["pagination"]["total_items"] == 1
    assert response.data["results"][0]["id"] == job_posting.id
    assert response.data["results"][0]["has_applied"] is False


@pytest.mark.django_db
def test_company_lists_only_own_job_postings(company_client, job_posting):
    JobPosting.objects.create(
        company=User.objects.create_user(
            username="externalcompany@example.com",
            email="externalcompany@example.com",
            password="testpassword",
        ),
        title="External Job",
        requisites="Node.js",
        required_education="Ensino Superior",
        salary_range="Acima de R$ 3.000,00",
    )

    response = company_client.get("/api/hiring/postings/")

    assert response.status_code == 200
    assert response.data["pagination"]["total_items"] == 1
    assert response.data["results"][0]["id"] == job_posting.id


@pytest.mark.django_db
def test_get_job_posting_detail(candidate_client, job_posting):
    response = candidate_client.get(f"/api/hiring/postings/{job_posting.id}/")

    assert response.status_code == 200
    assert response.data["posting"]["id"] == job_posting.id
    assert response.data["posting"]["title"] == job_posting.title


@pytest.mark.django_db
def test_company_can_update_own_job_posting(company_client, job_posting):
    response = company_client.put(
        f"/api/hiring/postings/{job_posting.id}/",
        {"dirty_fields": {"title": "Tech Lead Python"}},
        format="json",
    )

    job_posting.refresh_from_db()

    assert response.status_code == 200
    assert job_posting.title == "Tech Lead Python"


@pytest.mark.django_db
def test_company_cannot_update_other_company_job_posting(company_client, other_company):
    other_posting = JobPosting.objects.create(company=other_company, **posting_payload())

    response = company_client.put(
        f"/api/hiring/postings/{other_posting.id}/",
        {"dirty_fields": {"title": "Stolen Update"}},
        format="json",
    )

    other_posting.refresh_from_db()

    assert response.status_code == 404
    assert other_posting.title == "Senior Python Developer"


@pytest.mark.django_db
def test_company_can_cancel_own_job_posting(company_client, job_posting):
    response = company_client.delete(f"/api/hiring/postings/{job_posting.id}/")

    job_posting.refresh_from_db()

    assert response.status_code == 200
    assert job_posting.status == JobPostingStatus.CANCELED.value


@pytest.mark.django_db
def test_company_cannot_cancel_other_company_job_posting(company_client, other_company):
    other_posting = JobPosting.objects.create(company=other_company, **posting_payload())

    response = company_client.delete(f"/api/hiring/postings/{other_posting.id}/")

    other_posting.refresh_from_db()

    assert response.status_code == 404
    assert other_posting.status == JobPostingStatus.OPEN.value
