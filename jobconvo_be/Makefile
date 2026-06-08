build:
	docker compose build

up:
	docker compose run --rm --service-ports api

down:
	docker compose down

restart:
	docker compose down
	docker compose run --rm --service-ports api

makemigrations:
	docker compose exec api python manage.py makemigrations

migrate:
	docker compose exec api python manage.py migrate

create_superuser:
	docker compose exec api python manage.py createsuperuser

seed:
	docker compose exec api python manage.py seed