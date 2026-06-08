import pytest


def company_payload():
    return {
        "email": "testregistercompany@example.com",
        "password": "testpassword",
        "user_type": "company",
        "company_name": "Test Company",
    }


def candidate_payload():
    return {
        "email": "testregistercandidate@example.com",
        "password": "testpassword",
        "user_type": "candidate",
        "last_education": "Doutorado",
        "salary_expectation": 3000,
        "experiences": [],
    }


@pytest.mark.django_db
def test_register_company_works(api_client):
    response = api_client.post("/api/auth/register/", company_payload())
    assert response.status_code == 201


@pytest.mark.django_db
def test_register_company_already_exists(api_client):
    api_client.post("/api/auth/register/", company_payload())
    response = api_client.post("/api/auth/register/", company_payload())
    assert response.status_code == 400


@pytest.mark.django_db
def test_register_candidate_works(api_client):
    response = api_client.post("/api/auth/register/", candidate_payload())
    assert response.status_code == 201


@pytest.mark.django_db
def test_register_candidate_already_exists(api_client):
    api_client.post("/api/auth/register/", candidate_payload())
    response = api_client.post("/api/auth/register/", candidate_payload())
    assert response.status_code == 400
