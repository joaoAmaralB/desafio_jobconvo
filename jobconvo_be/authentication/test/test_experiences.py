import pytest


@pytest.mark.django_db
def test_get_experiences_candidate_works(candidate_client, candidate):
    response = candidate_client.get("/api/auth/experiences/", {"candidate_id": candidate.candidate.id})
    assert response.status_code == 200
    assert isinstance(response.data["experiences"], list)
