import random
from datetime import datetime

from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from authentication.models import Candidate, Experience, User
from hiring.models import Application, JobPosting
from utils.enums import (
    CANDIDATE_TYPE,
    COMPANY_TYPE,
    EDUCATION_LEVELS,
    SALARY_RANGES,
    JobPostingStatus,
)

SEED_RANDOM_VALUE = 20260606
MIN_POSTINGS_PER_MONTH = 2
MAX_POSTINGS_PER_MONTH = 5
MIN_APPLICATIONS_PER_CANDIDATE_MONTH = 1
MAX_APPLICATIONS_PER_CANDIDATE_MONTH = 6
MIN_APPLICATIONS_PER_COMPANY_MONTH = 3
MAX_APPLICATIONS_PER_COMPANY_MONTH = 10


def add_months(dt, months):
    month = dt.month - 1 + months
    year = dt.year + month // 12
    month = month % 12 + 1

    return dt.replace(year=year, month=month)


def get_seed_months():
    start = timezone.make_aware(datetime(2026, 1, 1, 0, 0, 0))
    now = timezone.localtime(timezone.now()).replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )

    months = []
    current = start

    while current <= now:
        months.append(current)
        current = add_months(current, 1)

    return months


def random_items(items, quantity, rng):
    if quantity >= len(items):
        return rng.sample(items, len(items))

    return rng.sample(items, quantity)


class Command(BaseCommand):
    help = "Cria grupos e usuários de desenvolvimento."

    def handle(self, *args, **options):
        rng = random.Random(SEED_RANDOM_VALUE)
        joined_date = timezone.make_aware(datetime(2026, 1, 1, 0, 0, 0))
        seed_months = get_seed_months()
        posting_statuses = [
            JobPostingStatus.OPEN.value,
            JobPostingStatus.CONCLUDED.value,
            JobPostingStatus.CANCELED.value,
        ]

        with transaction.atomic():
            candidate_group, _ = Group.objects.get_or_create(name=CANDIDATE_TYPE)
            company_group, _ = Group.objects.get_or_create(name=COMPANY_TYPE)

            company_users = []

            for i in range(50):
                user, created = User.objects.get_or_create(
                    username=f"empresa{i + 1}@gmail.com",
                    defaults={
                        "email": f"empresa{i + 1}@gmail.com",
                        "first_name": f"Empresa {i + 1}",
                        "date_joined": joined_date,
                    },
                )

                user.email = f"empresa{i + 1}@gmail.com"
                user.first_name = f"Empresa {i + 1}"
                user.date_joined = joined_date
                user.set_password("12345678")
                user.groups.set([company_group])
                user.save()

                company_users.append(user)

                action = "criada" if created else "atualizada"
                self.stdout.write(self.style.SUCCESS(f"Empresa {action}: {user.email}"))

            candidate_users = []

            experiences = [
                {
                    "company_name": "Empresa Anterior",
                    "position": "Cargo Anterior",
                    "description": "Descrição da experiência anterior",
                    "start_date": "2020-01-01",
                    "end_date": "2021-01-01",
                    "current": False,
                },
                {
                    "company_name": "Empresa Atual",
                    "position": "Cargo Atual",
                    "description": "Descrição da experiência atual",
                    "start_date": "2021-02-01",
                    "end_date": None,
                    "current": True,
                },
                {
                    "company_name": "Empresa Anterior 2",
                    "position": "Cargo Anterior 2",
                    "description": "Descrição da experiência anterior 2",
                    "start_date": "2019-01-01",
                    "end_date": "2020-01-01",
                    "current": False,
                },
                {
                    "company_name": "Empresa Anterior 3",
                    "position": "Cargo Anterior 3",
                    "description": "Descrição da experiência anterior 3",
                    "start_date": "2018-01-01",
                    "end_date": "2019-01-01",
                    "current": False,
                },
            ]

            self.stdout.write(self.style.SUCCESS("Criando 250 candidatos..."))

            for i in range(250):
                user, created = User.objects.get_or_create(
                    username=f"candidato{i + 1}@gmail.com",
                    defaults={
                        "email": f"candidato{i + 1}@gmail.com",
                        "date_joined": joined_date,
                    },
                )

                user.email = f"candidato{i + 1}@gmail.com"
                user.first_name = ""
                user.date_joined = joined_date
                user.set_password("12345678")
                user.groups.set([candidate_group])
                user.save()

                candidate, _ = Candidate.objects.update_or_create(
                    user=user,
                    defaults={
                        "last_education": EDUCATION_LEVELS[i % len(EDUCATION_LEVELS)][0],
                        "salary_expectation": 1000 + (i % 4) * 1000,
                    },
                )

                candidate_users.append(candidate)

                Experience.objects.filter(candidate=candidate).delete()

                for experience in experiences:
                    Experience.objects.create(candidate=candidate, **experience)

                action = "criado" if created else "atualizado"
                self.stdout.write(
                    self.style.SUCCESS(f"Candidato {i + 1} {action}: {user.email}")
                )

            self.stdout.write(
                self.style.SUCCESS("Criando vagas e candidaturas de desenvolvimento...")
            )
            JobPosting.objects.filter(company__in=company_users).delete()

            requisites = [
                """
                Experiência comprovada no desenvolvimento de aplicações web utilizando Python e Django em ambientes de produção,
                atuando na construção de APIs REST, modelagem de dados, autenticação de usuários, integrações com serviços externos
                e implementação de regras de negócio complexas. O profissional deverá possuir sólida compreensão da arquitetura
                do framework e das melhores práticas para desenvolvimento de sistemas escaláveis e de fácil manutenção.

                Espera-se conhecimento aprofundado em princípios de engenharia de software, incluindo Clean Code, SOLID,
                Design Patterns, Domain-Driven Design (DDD) e arquitetura orientada a serviços. O candidato deverá demonstrar
                capacidade de projetar soluções que equilibrem desempenho, segurança, escalabilidade e simplicidade operacional.

                Será responsável por participar de discussões técnicas, revisões de código, definição de padrões de desenvolvimento
                e planejamento de novas funcionalidades. Também deverá atuar na identificação e correção de gargalos de performance,
                problemas de arquitetura e oportunidades de melhoria contínua da plataforma.

                É desejável experiência prévia em produtos SaaS, sistemas de missão crítica ou aplicações com alto volume de usuários.
                Ter atuado em ambientes distribuídos, microsserviços ou arquiteturas orientadas a eventos será considerado um
                diferencial relevante para a posição.
                """,
                """
                Conhecimento avançado em bancos de dados relacionais, especialmente PostgreSQL, incluindo modelagem relacional,
                normalização de estruturas, criação de índices, otimização de consultas complexas e análise de planos de execução.
                O profissional deverá compreender como estruturar bases de dados eficientes para suportar crescimento sustentável.

                Espera-se domínio sobre conceitos de transações, isolamento, concorrência, bloqueios, integridade referencial,
                recuperação de falhas e boas práticas para garantir consistência dos dados em sistemas corporativos. Experiência
                com grandes volumes de registros será altamente valorizada.

                O candidato deverá ser capaz de diagnosticar problemas de performance relacionados ao banco de dados, propor
                melhorias estruturais, implementar mecanismos de cache e trabalhar em conjunto com outros desenvolvedores para
                otimizar operações críticas da aplicação.

                Conhecimentos em Redis, particionamento de tabelas, replicação, alta disponibilidade e monitoramento de bancos
                de dados serão considerados diferenciais importantes para candidatos que desejam atuar em projetos de maior escala
                e complexidade técnica.
                """,
                """
                Experiência sólida com desenvolvimento frontend utilizando React e TypeScript, participando da construção de
                interfaces modernas, responsivas e focadas em experiência do usuário. O profissional deverá possuir capacidade
                para transformar requisitos de negócio em componentes reutilizáveis e bem estruturados.

                Espera-se conhecimento em gerenciamento de estado, consumo de APIs, manipulação de formulários complexos,
                otimização de renderização, componentização e boas práticas relacionadas à organização de aplicações frontend
                de médio e grande porte.

                O candidato deverá colaborar diretamente com equipes de design e produto, contribuindo para a definição de fluxos,
                validação de experiências e implementação de soluções que garantam consistência visual e usabilidade em diferentes
                dispositivos e navegadores.

                Experiência com Next.js, Server Side Rendering, Static Site Generation, React Query, Zustand, Redux, Tailwind CSS
                ou bibliotecas equivalentes será considerada um diferencial relevante para profissionais que desejam atuar em
                projetos modernos e com foco em performance.
                """,
            ]

            postings_by_month = {
                month_index: [] for month_index in range(len(seed_months))
            }
            company_postings_by_month = {}

            for company_index, company in enumerate(company_users):
                for month_index, seed_month in enumerate(seed_months):
                    posting_created_at = seed_month.replace(day=1, hour=9)
                    postings_count = rng.randint(
                        MIN_POSTINGS_PER_MONTH,
                        MAX_POSTINGS_PER_MONTH,
                    )
                    company_postings_by_month[(company_index, month_index)] = []

                    for i in range(1, postings_count + 1):
                        month_label = seed_month.strftime("%m/%Y")
                        education = rng.choice(EDUCATION_LEVELS)[0]
                        salary_range = rng.choice(SALARY_RANGES)[0]
                        status = rng.choice(posting_statuses)
                        requisites_text = rng.choice(requisites)
                        job_posting, _ = JobPosting.objects.get_or_create(
                            title=f"Vaga {i} - {month_label} para {company.first_name}",
                            defaults={
                                "requisites": requisites_text,
                                "required_education": education,
                                "salary_range": salary_range,
                                "company": company,
                            },
                        )

                        job_posting.requisites = requisites_text
                        job_posting.required_education = education
                        job_posting.salary_range = salary_range
                        job_posting.status = status
                        job_posting.company = company
                        job_posting.save()
                        JobPosting.objects.filter(id=job_posting.id).update(
                            created_at=posting_created_at
                        )
                        postings_by_month[month_index].append(job_posting)
                        company_postings_by_month[(company_index, month_index)].append(
                            job_posting
                        )

            for candidate_user in candidate_users:
                for month_index, seed_month in enumerate(seed_months):
                    monthly_postings = postings_by_month[month_index]
                    applications_count = rng.randint(
                        MIN_APPLICATIONS_PER_CANDIDATE_MONTH,
                        MAX_APPLICATIONS_PER_CANDIDATE_MONTH,
                    )

                    for job_posting in random_items(
                        monthly_postings,
                        applications_count,
                        rng,
                    ):
                        application, _ = Application.objects.get_or_create(
                            candidate=candidate_user,
                            job_posting=job_posting,
                        )

                        application.application_date = seed_month.replace(
                            day=rng.randint(1, 24),
                            hour=rng.choice([10, 12, 15]),
                        )
                        application.save(update_fields=["application_date"])

            for company_index, _company in enumerate(company_users):
                for month_index, seed_month in enumerate(seed_months):
                    monthly_company_postings = company_postings_by_month[
                        (company_index, month_index)
                    ]
                    company_applications_count = rng.randint(
                        MIN_APPLICATIONS_PER_COMPANY_MONTH,
                        MAX_APPLICATIONS_PER_COMPANY_MONTH,
                    )

                    for application_index in range(company_applications_count):
                        application, _ = Application.objects.get_or_create(
                            candidate=rng.choice(candidate_users),
                            job_posting=monthly_company_postings[
                                application_index % len(monthly_company_postings)
                            ],
                        )
                        application.application_date = seed_month.replace(
                            day=rng.randint(1, 24),
                            hour=rng.choice([10, 12, 15]),
                        )
                        application.save(update_fields=["application_date"])

        self.stdout.write(self.style.SUCCESS("Seed de desenvolvimento concluida."))
