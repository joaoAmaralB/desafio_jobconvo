import pytest


@pytest.mark.parametrize(
    "client_name, url, expected_status",
    [
        ("api_client", "/api/auth/me/", 403),
        ("api_client", "/api/auth/profile/", 403),
        ("company_client", "/api/auth/me/", 200),
        ("company_client", "/api/auth/profile/", 200),
        ("candidate_client", "/api/auth/me/", 200),
        ("candidate_client", "/api/auth/profile/", 200),
    ],
)
@pytest.mark.django_db
def test_permissions(request, client_name, url, expected_status):
    api_client = request.getfixturevalue(client_name)

    response = api_client.get(url)

    assert response.status_code == expected_status


@pytest.mark.parametrize("client_name", ["company_client", "candidate_client"])
@pytest.mark.django_db
def test_experiences_requires_candidate_id(request, client_name):
    api_client = request.getfixturevalue(client_name)

    response = api_client.get("/api/auth/experiences/")

    assert response.status_code == 400


@pytest.mark.parametrize(
    "client_name, expected_status",
    [
        ("api_client", 403),
        ("company_client", 200),
        ("candidate_client", 200),
    ],
)
@pytest.mark.django_db
def test_experiences_with_candidate_id(request, client_name, expected_status, candidate):
    api_client = request.getfixturevalue(client_name)

    response = api_client.get("/api/auth/experiences/", {"candidate_id": candidate.candidate.id})

    assert response.status_code == expected_status
