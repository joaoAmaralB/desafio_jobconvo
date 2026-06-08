from enum import Enum

EDUCATION_LEVELS = [
    ("Ensino Fundamental", "Ensino Fundamental"),
    ("Ensino Médio", "Ensino Médio"),
    ("Tecnólogo", "Tecnólogo"),
    ("Ensino Superior", "Ensino Superior"),
    ("Pós / MBA / Mestrado", "Pós / MBA / Mestrado"),
    ("Doutorado", "Doutorado"),
]

SALARY_RANGES = [
    ("Até R$ 1.000,00", "Até R$ 1.000,00"),
    ("De R$ 1.000,00 a R$ 2.000,00", "De R$ 1.000,00 a R$ 2.000,00"),
    ("De R$ 2.000,00 a R$ 3.000,00", "De R$ 2.000,00 a R$ 3.000,00"),
    ("Acima de R$ 3.000,00", "Acima de R$ 3.000,00"),
]

EDUCATION_WEIGHTS = {
    "Ensino Fundamental": 1,
    "Ensino Médio": 2,
    "Tecnólogo": 3,
    "Ensino Superior": 4,
    "Pós / MBA / Mestrado": 5,
    "Doutorado": 6,
}

SALARY_WEIGHTS = {
    "Até R$ 1.000,00": 1,
    "De R$ 1.000,00 a R$ 2.000,00": 2,
    "De R$ 2.000,00 a R$ 3.000,00": 3,
    "Acima de R$ 3.000,00": 4,
}


class JobPostingStatus(Enum):
    OPEN = "Aberta"
    CONCLUDED = "Concluída"
    CANCELED = "Cancelada"


COMPANY_TYPE = "company"
CANDIDATE_TYPE = "candidate"
