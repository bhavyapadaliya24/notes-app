<div align="center">

# Noteify

### A clean, distraction free personal notes workspace built with Flask

[![Python](https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.1-1D2728?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-D71F00?style=for-the-badge)](https://www.sqlalchemy.org/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-FFC94B?style=for-the-badge)](LICENSE)

[Features](#features) · [Tech Stack](#tech-stack) · [Project Structure](#project-structure) · [Local Setup](#local-setup) · [Deployment](#deploying-to-vercel) · [Author](#author)

</div>

<br>

> **Noteify** gives your everyday thoughts, tasks, and reminders a private, responsive home. Capture notes quickly, read long entries in a full screen reader, organize by category, star favorites, copy text with one click, and stay signed in seamlessly across desktop and mobile browsers.

<br>

## Features

| Feature | What It Does |
| :--- | :--- |
| **Smart Authentication** | Sign up with hashed passwords (`werkzeug.security`), log in with **username or email**, and stay signed in with persistent **Keep me logged in** cookies. |
| **Full Note CRUD** | Create, edit, read, and delete notes with instant validation and a custom confirmation popup modal. |
| **Full Note Reader** | Click any card to open its complete content in a clean reader modal with direct Favorite, Copy Text, and Edit actions. |
| **One Click Copy** | Copy the full note body directly from any note card, dropdown menu, or reader modal with visual confirmation. |
| **Favorites & Hidden View** | Star important notes with live database updates, or hide older notes from the main feed and restore them anytime from the **Hidden** tab. |
| **Categories & Live Search** | Filter across `Work`, `Personal`, `Education`, `Ideas`, `Reading`, and `Others` with live counts and instant keyword search. |
| **Account Settings** | Update your display username and change your password after verifying your current password. |
| **Responsive Craft UI** | Light paper dot canvas, category colored cards, tactile buttons, collapsible desktop sidebar, mobile slide out drawer, and custom `404` / `500` error pages. |

<br>

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python, Flask, Werkzeug, Jinja2 |
| **Database** | Flask SQLAlchemy, SQLite (local development), PostgreSQL + `psycopg2` (production) |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Testing** | Python `unittest` with isolated in memory SQLite |
| **Hosting** | Vercel Serverless (`@vercel/python`) |

<br>

## Project Structure

| File / Folder | Purpose |
| :--- | :--- |
| `app.py` | Flask app configuration, routes, session handling, CRUD endpoints, and error handlers |
| `models.py` | SQLAlchemy `User` and `Note` models with one to many relationship |
| `templates/` | Jinja2 HTML templates (`index.html`, `register.html`, `login.html`, `dashboard.html`, `error.html`) |
| `static/` | Stylesheets (`style.css`, `dashboard.css`) and frontend interactions (`dashboard.js`) |
| `test.py` | Automated test suite covering auth, persistence, CRUD, ownership checks, settings, and errors |
| `requirements.txt` | Pinned Python package dependencies |
| `vercel.json` | Vercel routing configuration for Flask |

<br>

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/bhavyapadaliya24/notes-app.git
   cd notes-app
   ```

2. **Create and activate a virtual environment**
   ```bash
   python -m venv venv
   ```
   Windows (PowerShell):
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   macOS / Linux:
   ```bash
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the development server**
   ```bash
   flask --app app run --debug
   ```

5. **Open in browser**  
   Visit `http://127.0.0.1:5000`. SQLite tables are created automatically on startup.

<br>

## Running Tests

Run the automated `unittest` suite using an isolated in memory database:

```bash
python test.py -v
```

<br>

## Deploying to Vercel

Vercel runs Python apps as serverless functions without a writable local disk, so pair it with a free managed PostgreSQL database (such as **Neon**, **Supabase**, or **Aiven**) and configure these environment variables in your Vercel project settings:

| Variable | Value |
| :--- | :--- |
| `DATABASE_URL` | Your PostgreSQL connection string (`postgresql://...`) |
| `SECRET_KEY` | A long, fixed random secret key for signing persistent session cookies |
| `FLASK_DEBUG` | `0` |

<br>

## Author

<div align="left">

**Bhavya Padaliya**  
[![GitHub](https://img.shields.io/badge/GitHub-bhavyapadaliya24-1D2728?style=flat-square&logo=github)](https://github.com/bhavyapadaliya24)

</div>

## License

Licensed under the [MIT License](LICENSE).
