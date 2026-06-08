from datetime import datetime
from decimal import Decimal

from dateutil.relativedelta import relativedelta

from authentication.models import User
from utils.enums import CANDIDATE_TYPE, COMPANY_TYPE


def is_company(user: User) -> bool:
    return user.groups.filter(name=COMPANY_TYPE).exists()


def is_candidate(user: User) -> bool:
    return user.groups.filter(name=CANDIDATE_TYPE).exists()


def get_salary_expectation_weight(salary_expectation) -> int:
    salary_expectation = Decimal(salary_expectation)

    if salary_expectation <= Decimal("1000"):
        return 1
    if salary_expectation <= Decimal("2000"):
        return 2
    if salary_expectation <= Decimal("3000"):
        return 3
    return 4


def get_competencia(user: User) -> datetime:
    return user.date_joined


def get_months_competencia(user: User):
    start = get_competencia(user).replace(tzinfo=None)
    now = datetime.now()

    months = []

    current = start
    while current <= now:
        months.append(current)
        current += relativedelta(months=1)

    return months


def get_months(months: list[str]) -> list[datetime]:
    parsed_months = [datetime.strptime(month, "%m/%Y") for month in months]
    return sorted(parsed_months)


def get_months_str(months: list[datetime]) -> list[str]:
    return [month.strftime("%m/%Y") for month in months]
