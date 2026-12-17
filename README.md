# Noteify

Noteify is a personal notes web application built with Python and Flask. It gives users a private workspace to write, organize, star, archive, and manage everyday notes across desktop and mobile browsers.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Backend | Python, Flask, Werkzeug |
| Database | SQLAlchemy, SQLite (local), PostgreSQL (production) |
| Frontend | HTML5, CSS3, Vanilla JavaScript, Jinja2 |
| Deployment | Vercel (`@vercel/python`) |

## Features

1. **User Authentication**: Registration with hashed passwords (`werkzeug.security`), login using either username or email, session persistence, and logout.
2. **Full Note Management**: Create new notes, open full content in a dedicated reader modal, edit existing notes, and delete notes through a confirmation dialog.
3. **Favorites & Hidden Notes**: Star important notes with instant persistence, or hide older notes from the main feed and restore them later from the Hidden tab.
4. **Categories & Search**: Organize notes across `Work`, `Personal`, `Education`, `Ideas`, `Reading`, and `Others` with live category counts and instant search filtering.
5. **Account Settings**: Update your display username and change your password after verifying your current password.
6. **Responsive Layout**: Collapsible desktop sidebar, mobile slide-out drawer, streamlined mobile view, and custom `404` / `500` error pages.

## Project Structure

| Path | Purpose |
| :--- | :--- |
| `app.py` | Flask application, routes, authentication, and error handlers |
| `models.py` | SQLAlchemy `User` and `Note` database models |
| `templates/` | Jinja2 templates (`index.html`, `register.html`, `login.html`, `dashboard.html`, `error.html`) |
| `static/` | Stylesheets (`style.css`, `dashboard.css`) and client interactions (`dashboard.js`) |
| `test.py` | Automated `unittest` suite using an isolated in-memory SQLite database |
| `requirements.txt` | Python dependencies |
| `vercel.json` | Vercel serverless routing configuration |

## Local Setup

1. Clone the repository and move into the project directory:
   ```bash
   git clone https://github.com/bhavyapadaliya24/notes-app.git
   cd notes-app
   ```

2. Create and activate a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```
   On Windows (PowerShell):
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   On macOS/Linux:
   ```bash
   source venv/bin/activate
   ```

3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the development server:
   ```bash
   flask --app app run --debug
   ```

5. Open `http://127.0.0.1:5000` in your browser. SQLite tables are created automatically on startup.

## Running Tests

Run the automated test suite with:

```bash
python test.py -v
```

## Deploying to Vercel

Vercel runs serverless functions on a read-only filesystem, so connect an external PostgreSQL database (such as Neon, Supabase, or Aiven) and set the following environment variables in your Vercel project settings:

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string (`postgresql://...`) |
| `SECRET_KEY` | Random secret string used to sign Flask sessions |
| `FLASK_DEBUG` | Set to `0` in production |

## Author

Created by **Bhavya Padaliya**  
GitHub: [https://github.com/bhavyapadaliya24](https://github.com/bhavyapadaliya24)

## License

This project is licensed under the [MIT License](LICENSE).
