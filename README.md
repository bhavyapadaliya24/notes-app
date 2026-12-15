# Noteify — Personal Notes Web Application

A clean, responsive personal notes web application built with **Python**, **Flask**, **Flask-SQLAlchemy**, and **SQLite**, featuring a Midnight & Electric Mint UI.

## Features

- **Landing Page**: Responsive overview with navigation to Login, Register, and Dashboard.
- **Authentication**:
  - User registration with hashed passwords (`werkzeug.security`), duplicate username/email checks, and flash feedback.
  - Login with **username or email**, session management, and logout.
- **Notes Dashboard**:
  - Create, read (Full Note Reader modal), edit, and delete notes (custom confirmation modal).
  - Favorite / star notes persisted in SQLite with instant AJAX updates.
  - Hide & restore notes via the **Hidden** sidebar tab.
  - Category breakdown (`Work`, `Personal`, `Education`, `Ideas`, `Reading`, `Others`) with live counts, category filtering, and search.
  - Notifications popover with dynamic workspace summary and mark-as-read action.
  - Account Settings to update username and change password.
  - Responsive desktop sidebar & mobile slide-out drawer.

## Project Structure

```text
notes-app/
├── app.py
├── models.py
├── requirements.txt
├── test.py
├── static/
│   ├── style.css
│   ├── dashboard.css
│   └── dashboard.js
└── templates/
    ├── index.html
    ├── register.html
    ├── login.html
    ├── dashboard.html
    └── error.html
```

## Setup & Run Locally

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Start the Flask server:
   ```bash
   flask --app app run --debug
   ```
3. Open `http://127.0.0.1:5000` in your browser.

## Run Tests

```bash
python test.py
```
