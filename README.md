# Desafio JobConvo

O projeto está dividido em duas partes:

- **Frontend:** `jobconvo_fe`
- **Backend:** `jobconvo_be`

---

# Backend

### Stack

- Docker
- Python
- Django
- PostgreSQL

## Setup

Entre na pasta do backend:

```bash
cd jobconvo_be
```

### Instalação do Make

Ubuntu / Debian:

```bash
sudo apt update
sudo apt install make -y
```

Verifique a instalação:

```bash
make --version
```

### Configure as variáveis de ambiente

Crie um arquivo `.env` **na raiz da pasta `jobconvo_be`**:

```text
jobconvo_be/
├── .env
├── Dockerfile
├── manage.py
└── ...
```

Conteúdo do arquivo:

```env
SECRET_KEY='django-insecure-6cq&)a-x@x-&z-lvrhwo%r*fnjijs2(+oe@@igqr0*)=no^^dm'

POSTGRES_DB=jobconvo
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_HOST=db
POSTGRES_PORT=5432
```

### Build dos containers

```bash
make build
```

### Suba a aplicação

```bash
make up
```

### Execute as migrações

Em outro terminal, acesse novamente a pasta do backend:

```bash
cd jobconvo_be
```

Execute as migrações:

```bash
make migrate
```

### Popular o banco de dados

Para preencher o banco com dados de exemplo:

```bash
make seed
```

---

# Frontend

### Stack

- React + Vite
- React Compiler
- TailwindCSS
- Docker
- shadcn/ui

## Setup

Entre na pasta do frontend:

```bash
cd jobconvo_fe
```

### Configure as variáveis de ambiente

Crie um arquivo `.env` **na raiz da pasta `jobconvo_fe`**:

```text
jobconvo_fe/
├── .env
├── package.json
├── vite.config.ts
└── ...
```

Conteúdo do arquivo:

```env
VITE_API_URL=http://localhost:8003/api
```

### Build dos containers

```bash
make build
```

### Suba a aplicação

```bash
make up
```

---

# Usuários para Teste

Após executar o comando:

```bash
make seed
```

O banco será populado com usuários de exemplo para facilitar os testes da aplicação.

### Candidato

- E-mail: `candidato1@gmail.com`
- Senha: `12345678`

### Empresa

- E-mail: `empresa1@gmail.com`
- Senha: `12345678`

Utilize qualquer um dos usuários acima para acessar a aplicação e testar as funcionalidades disponíveis para cada perfil.
