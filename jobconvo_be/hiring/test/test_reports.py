import pytest


@pytest.mark.django_db
def test_company_can_get_reports(company_client):
    response = company_client.get("/api/hiring/reports/")

    assert response.status_code == 200
    assert "charts_data" in response.data
    assert "months" in response.data


@pytest.mark.django_db
def test_candidate_can_get_reports(candidate_client):
    response = candidate_client.get("/api/hiring/reports/")

    assert response.status_code == 200
    assert "charts_data" in response.data
    assert "months" in response.data


@pytest.mark.django_db
def test_reports_accept_month_filter(company_client):
    response = company_client.get("/api/hiring/reports/", {"months[]": ["01/2026", "02/2026"]})

    assert response.status_code == 200
    assert response.data["months"] == ["01/2026", "02/2026"]
