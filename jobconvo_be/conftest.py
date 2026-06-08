import pytest
from django.contrib.auth.models import Group
from rest_framework.test import APIClient

from authentication.models import Candidate, User


@pytest.fixture
def candidate_group():
    group, _ = Group.objects.get_or_create(name="candidate")
    return group


@pytest.fixture
def company_group():
    group, _ = Group.objects.get_or_create(name="company")
    return group


@pytest.fixture
def candidate(candidate_group):
    user = User.objects.create_user(
        username="testcandidate@example.com",
        email="testcandidate@example.com",
        password="testpassword",
    )
    user.groups.add(candidate_group)
    Candidate.objects.create(
        user=user,
        last_education="Doutorado",
        salary_expectation=3000,
    )
    return user


@pytest.fixture
def company(company_group):
    user = User.objects.create_user(
        username="testcompany@example.com",
        email="testcompany@example.com",
        password="testpassword",
        first_name="Test Company",
    )
    user.groups.add(company_group)
    return user


@pytest.fixture
def candidate_client(candidate):
    client = APIClient()
    client.force_authenticate(user=candidate)
    return client


@pytest.fixture
def company_client(company):
    client = APIClient()
    client.force_authenticate(user=company)
    return client


@pytest.fixture
def api_client():
    return APIClient()
