import pytest


@pytest.mark.django_db
def test_login_candidate_works(api_client, candidate):
    response = api_client.post(
        "/api/auth/login/",
        {
            "email": candidate.email,
            "password": "testpassword",
            "user_type": "candidate",
        },
    )
    assert response.status_code == 200


@pytest.mark.django_db
def test_login_candidate_wrong_password(api_client, candidate):
    response = api_client.post(
        "/api/auth/login/",
        {
            "email": candidate.email,
            "password": "wrongpassword",
            "user_type": "candidate",
        },
    )
    assert response.status_code == 401


@pytest.mark.django_db
def test_login_company_works(api_client, company):
    response = api_client.post(
        "/api/auth/login/",
        {
            "email": company.email,
            "password": "testpassword",
            "user_type": "company",
        },
    )
    assert response.status_code == 200


@pytest.mark.django_db
def test_login_company_wrong_password(api_client, company):
    response = api_client.post(
        "/api/auth/login/",
        {
            "email": company.email,
            "password": "wrongpassword",
            "user_type": "company",
        },
    )
    assert response.status_code == 401
