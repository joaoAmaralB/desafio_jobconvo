import pytest


@pytest.mark.django_db
def test_get_profile_candidate_works(candidate_client):
    response = candidate_client.get("/api/auth/profile/")
    assert response.status_code == 200
    assert "salary_expectation" in response.data
    assert "experiences" in response.data


@pytest.mark.django_db
def test_get_profile_company_works(company_client):
    response = company_client.get("/api/auth/profile/")
    assert response.status_code == 200
    assert "company_name" in response.data
