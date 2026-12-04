# 📊 GitHub Repository Analytics

## 🚀 Project Overview

GitHub Repository Analytics is a web-based application designed to analyze GitHub repositories and provide useful insights about repository activity, development progress, and project statistics.

The application uses a modern frontend, Python backend, and database to organize and display repository information through an interactive dashboard.

## 🎯 Objectives

- Analyze GitHub repository information.
- Retrieve repository data using the GitHub API.
- Display repository statistics in an organized dashboard.
- Provide useful insights into repository activity.
- Store and manage analytics data using a database.
- Create a simple and user-friendly interface.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- FastAPI
- REST API

### Database
- SQLite
- SQL

### Tools
- Visual Studio Code
- Git
- GitHub
- GitHub API

## 📂 Project Structure

```text
github-repository-analytics/
│
├── backend/
│   ├── analytics.py
│   ├── database.py
│   ├── github_api.py
│   ├── main.py
│   ├── models.py
│   └── requirements.txt
│
├── database/
│   └── schema.sql
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Mounika-bat/web-capstone.git
```

### 2. Navigate to the Project

```bash
cd web-capstone
```

### 3. Backend Setup

Open the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend server:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

### 5. Database Setup

The project uses SQLite for database management.

The database schema is available in:

```text
database/schema.sql
```

The backend database configuration is available in:

```text
backend/database.py
```

SQLite does not require a separate database server.

Follow the database initialization logic configured in the backend before running the application.

## 🔄 Application Architecture

The application follows a three-layer architecture:

**1. Frontend Layer**
- Provides the user interface.
- Displays repository analytics.
- Communicates with the backend using API requests.

**2. Backend Layer**
- Handles application logic.
- Retrieves GitHub repository information.
- Processes repository analytics.
- Provides REST API endpoints.

**3. Database Layer**
- Stores structured application data.
- Manages database operations.
- Supports data retrieval and persistence.

## 🌟 Key Features

- GitHub API integration.
- Repository data retrieval.
- Repository analytics processing.
- Interactive web dashboard.
- REST API backend.
- SQLite database integration.
- Organized frontend and backend architecture.

## 🔮 Future Enhancements

- Advanced repository comparison.
- Contributor activity analysis.
- Commit history visualization.
- Repository performance insights.
- Automated analytics reports.
- Advanced data visualization.
- AI-powered repository recommendations.

## 🎓 Project Information

**Project Name:** GitHub Repository Analytics

**Project Type:** Full-Stack Web Application

**Domain:** Web Development and Data Analytics

**Frontend:** React.js

**Backend:** Python FastAPI

**Database:** SQLite

## 👩‍💻 Author

**Mounika**

GitHub: https://github.com/Mounika-bat

## 📜 License

This project is developed for educational and academic purposes.
