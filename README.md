# ShopBite – Dynamic E-Commerce Website for Products and Restaurants

## Project Structure

```text
ShopBite/
├── .gitignore
├── README.md
├── frontend/                 # React + Vite application
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       │   └── api.js        # Centralized Axios instance
│       ├── App.jsx
│       └── main.jsx
└── backend/                  # Django + DRF application
    ├── .env.example
    ├── config/               # Django project
    └── core/                 # Django app
```

## Required Software

- **Node.js** (v18+ recommended) and **npm**
- **Python** (3.10+ recommended)
- **MySQL Server** (8.0+ recommended)

## Installation Commands

### 1. Frontend Setup

```powershell
cd frontend
npm install
```

### 2. Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install django djangorestframework django-cors-headers mysqlclient pillow python-dotenv
```

## MySQL Configuration

1. Start MySQL Server and log in to the MySQL shell:
   ```sql
   CREATE DATABASE IF NOT EXISTS shopbite_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your `DB_USER`, `DB_PASSWORD`, and `SECRET_KEY`.
3. Run Django migrations:
   ```powershell
   cd backend
   .\venv\Scripts\Activate.ps1
   python manage.py migrate
   ```

## Starting the Development Servers

- **Frontend (`http://localhost:5173`):**
  ```powershell
  cd frontend
  npm run dev
  ```
- **Backend (`http://127.0.0.1:8000`):**
  ```powershell
  cd backend
  .\venv\Scripts\Activate.ps1
  python manage.py runserver
  ```

## Health Check Endpoint

- `GET http://127.0.0.1:8000/api/health/`
  ```json
  {
    "status": "success",
    "message": "ShopBite backend is running"
  }
  ```
