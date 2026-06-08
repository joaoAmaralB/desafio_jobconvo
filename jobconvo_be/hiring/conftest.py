import pytest

from hiring.models import Application, JobPosting


@pytest.fixture
def jobpostings(company):

    job_posting1 = JobPosting.objects.create(
        company=company,
        title="Desenvolvedor Python",
        requisites="Experiência com Django e DRF",
        required_education="Tecnólogo",
        salary_range="De R$ 1.000,00 a R$ 2.000,00",
    )
    job_posting2 = JobPosting.objects.create(
        company=company,
        title="Analista de Dados",
        requisites="Experiência com Python e Pandas",
        required_education="Tecnólogo",
        salary_range="De R$ 1.500,00 a R$ 2.500,00",
    )
    return [job_posting1, job_posting2]


@pytest.fixture
def applications(jobpostings, candidate):

    application1 = Application.objects.create(candidate=candidate, job_posting=jobpostings[0])
    application2 = Application.objects.create(candidate=candidate, job_posting=jobpostings[1])
    return [application1, application2]
