import pytest


@pytest.mark.parametrize(
    "method, url, expected_status",
    [
        ("get", "/api/hiring/postings/", 403),
        ("post", "/api/hiring/postings/", 403),
        ("get", "/api/hiring/applications/", 403),
        ("post", "/api/hiring/applications/", 403),
        ("get", "/api/hiring/reports/", 403),
    ],
)
@pytest.mark.django_db
def test_anonymous_user_cannot_access_hiring_endpoints(api_client, method, url, expected_status):
    response = getattr(api_client, method)(url)

    assert response.status_code == expected_status


@pytest.mark.django_db
def test_candidate_cannot_create_job_posting(candidate_client):
    response = candidate_client.post(
        "/api/hiring/postings/",
        {
            "title": "Senior Python Developer",
            "requisites": "Django, DRF and PostgreSQL",
            "required_education": "Ensino Superior",
            "salary_range": "Acima de R$ 3.000,00",
        },
    )

    assert response.status_code == 403


@pytest.mark.django_db
def test_company_cannot_apply_to_job_posting(company_client):
    response = company_client.post("/api/hiring/applications/", {"job_posting_id": 1})

    assert response.status_code == 403
