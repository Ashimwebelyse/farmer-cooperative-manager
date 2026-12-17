# Farmer Cooperative Contribution Manager

A web-based application designed to help farmer cooperatives manage member information, record monthly contributions, and monitor contribution progress.

## Project Overview

The Farmer Cooperative Contribution Manager provides a centralized platform for managing cooperative members and their monthly financial contributions. It supports two user roles: Treasurer and Member.

The system aims to improve contribution tracking, record management, accountability, and access to contribution information.

## Main Features

### Treasurer
- Secure login and role-based access.
- View and manage cooperative members.
- Register and update member information.
- Record monthly member contributions.
- View contribution records.
- View monthly contribution analytics.
- Validate contribution amounts and prevent duplicate monthly contributions.

### Member
- Secure login.
- View personal contribution statements.
- View contribution history.
- Track annual contribution progress toward the yearly target.

## Business Rules

- Minimum monthly contribution: **10,000 RWF**.
- Annual contribution target: **120,000 RWF**.
- A member can make only one contribution per month.
- Contribution records are associated with cooperative members.

## Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Frontend development |
| TypeScript | Frontend programming language |
| Tailwind CSS | User interface styling |
| Django | Backend development |
| Django REST Framework | API development |
| Supabase | Database and authentication |
| Git and GitHub | Version control and source code management |

## System Architecture

The application uses a client-server architecture.

1. The Next.js frontend provides the user interface.
2. Supabase Auth manages user authentication.
3. The frontend sends authenticated requests to the Django REST API using Bearer tokens.
4. Django verifies authentication and user roles.
5. Django communicates with the Supabase PostgreSQL database to manage cooperative records.

## Project Structure

```text
farmer-cooperative-manager/
│
├── backend/
│   ├── config/
│   ├── cooperative/
│   └── manage.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   └── utils/
│   └── package.json
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Python 3.12+
- Node.js 22+
- npm
- Git
- Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/Ashimwebelyse/farmer-cooperative-manager.git
cd farmer-cooperative-manager
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install django djangorestframework django-cors-headers python-dotenv "psycopg[binary]" requests
```

Configure the required environment variables in a local `.env` file using your own Supabase project credentials.

Run the backend:

```bash
python manage.py runserver
```

Backend address:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Configure the required Supabase environment variables in `.env.local`.

Run the frontend:

```bash
npm run dev
```

Frontend address:

`http://localhost:3000/`

## Testing

The backend includes automated tests for important application requirements, including:

- Successful contribution creation by a treasurer.
- Rejection of contributions below the minimum amount.
- Prevention of duplicate monthly contributions.
- Restriction of members from accessing treasurer-only endpoints.
- Rejection of unauthenticated requests.

Run the tests from the backend folder:

```bash
python manage.py test
```

## Project Objectives

- Improve cooperative contribution management.
- Maintain organized member and contribution records.
- Enforce contribution rules.
- Provide transparent contribution statements.
- Help treasurers monitor monthly contribution performance.

## Author

**Ashimwe Belyse**

Registration Number: **223008915**

## Project Type

Academic Project – Client-Server Application Development

