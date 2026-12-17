import hashlib
import os
import uuid
from datetime import timedelta
from flask import Flask, render_template, request, redirect, url_for, flash, session, jsonify, make_response
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, Note, SiteStats, Visitor

app = Flask(__name__)

database_url = os.environ.get("DATABASE_URL", "sqlite:///noteify.db")
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config["SQLALCHEMY_DATABASE_URI"] = database_url
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-noteify-secret-key")
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=3650)
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

ALLOWED_CATEGORIES = {"Work", "Personal", "Education", "Ideas", "Reading", "Others"}


def normalize_category(raw_category: str) -> str:
    value = (raw_category or "").strip()
    return value if value in ALLOWED_CATEGORIES else "Others"

db.init_app(app)

with app.app_context():
    db.create_all()


def record_home_visit():
    stats = db.session.get(SiteStats, 1)
    if not stats:
        try:
            db.session.add(SiteStats(id=1, total_visits=0, unique_visitors=0))
            db.session.commit()
        except IntegrityError:
            db.session.rollback()

    vid_cookie = (request.cookies.get("noteify_vid") or "").strip()
    new_vid_to_set = None
    is_new_unique = False

    if vid_cookie:
        visitor_hash = hashlib.sha256(vid_cookie.encode("utf-8")).hexdigest()
        if not Visitor.query.filter_by(visitor_key=visitor_hash).first():
            try:
                db.session.add(Visitor(visitor_key=visitor_hash))
                db.session.flush()
                is_new_unique = True
            except IntegrityError:
                db.session.rollback()
    else:
        raw_vid = uuid.uuid4().hex
        visitor_hash = hashlib.sha256(raw_vid.encode("utf-8")).hexdigest()
        try:
            db.session.add(Visitor(visitor_key=visitor_hash))
            db.session.flush()
            is_new_unique = True
            new_vid_to_set = raw_vid
        except IntegrityError:
            db.session.rollback()

    updates = {SiteStats.total_visits: SiteStats.total_visits + 1}
    if is_new_unique:
        updates[SiteStats.unique_visitors] = SiteStats.unique_visitors + 1

    db.session.query(SiteStats).filter_by(id=1).update(updates)
    db.session.commit()

    stats = db.session.get(SiteStats, 1)
    return stats.unique_visitors, stats.total_visits, new_vid_to_set


@app.route("/")
def home():
    unique_visitors, total_visits, new_vid = record_home_visit()
    resp = make_response(
        render_template(
            "index.html",
            unique_visitors=unique_visitors,
            total_visits=total_visits,
        )
    )
    if new_vid:
        resp.set_cookie(
            "noteify_vid",
            new_vid,
            max_age=60 * 60 * 24 * 365 * 10,
            httponly=True,
            samesite="Lax",
        )
    return resp


@app.route("/register", methods=["GET", "POST"])
def register():
    if session.get("user_id"):
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        if not name or not email or not password:
            flash("All fields are required.", "error")
            return render_template("register.html")

        if len(password) < 8:
            flash("Password must be at least 8 characters.", "error")
            return render_template("register.html")

        if password != confirm_password:
            flash("Passwords do not match.", "error")
            return render_template("register.html")

        if User.query.filter_by(name=name).first():
            flash("Username is already taken.", "error")
            return render_template("register.html")

        if User.query.filter_by(email=email).first():
            flash("Email is already registered.", "error")
            return render_template("register.html")

        new_user = User(name=name, email=email, password=generate_password_hash(password))
        db.session.add(new_user)
        db.session.commit()

        flash("Account created successfully! Please sign in.", "success")
        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if session.get("user_id"):
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        identifier = request.form.get("identifier", "").strip()
        password = request.form.get("password", "")

        if not identifier or not password:
            flash("Username or email and password are required.", "error")
            return render_template("login.html")

        user = User.query.filter(
            or_(User.email == identifier.lower(), User.name == identifier)
        ).first()

        if not user or not check_password_hash(user.password, password):
            flash("Invalid username/email or password.", "error")
            return render_template("login.html")

        session.permanent = bool(request.form.get("remember"))
        session["user_id"] = user.id
        session["user_name"] = user.name
        session["user_email"] = user.email
        flash(f"Welcome back, {user.name}!", "success")
        return redirect(url_for("dashboard"))

    return render_template("login.html")


@app.route("/dashboard",methods=["POST","GET"])
def dashboard():
    if not session.get("user_id"):
        flash("Please sign in to access your dashboard.", "error")
        return redirect(url_for("login"))

    if request.method == "POST":
        title = request.form.get("title", "").strip()
        category = normalize_category(request.form.get("category", "Others"))
        content = request.form.get("content", "").strip()

        if not title or not content:
            flash("Title and content are required.", "error")
            return redirect(url_for("dashboard"))

        new_note = Note(title=title, category=category, content=content, user_id=session["user_id"])
        db.session.add(new_note)
        db.session.commit()

        flash("Note created successfully!", "success")
        return redirect(url_for("dashboard"))

    elif request.method == "GET":
        current_user = db.session.get(User, session["user_id"])
        if not current_user:
            session.clear()
            flash("Please sign in to access your dashboard.", "error")
            return redirect(url_for("login"))

        session["user_email"] = current_user.email
        session["user_name"] = current_user.name

        all_notes = Note.query.filter_by(user_id=session["user_id"]).order_by(Note.created_at.desc()).all()
        active_notes = [note for note in all_notes if not note.is_archived]
        hidden_notes = [note for note in all_notes if note.is_archived]

        category_counts = {}
        for note in active_notes:
            category_counts[note.category] = category_counts.get(note.category, 0) + 1

        selected_category = request.args.get("category", "all").strip() or "all"
        active_view = request.args.get("view", "dashboard").strip() or "dashboard"
        if selected_category != "all":
            filtered_active = [n for n in active_notes if n.category.lower() == selected_category.lower()]
            user_notes = filtered_active + hidden_notes
            active_view = "categories"
        else:
            user_notes = all_notes

        favorites_count = sum(1 for note in active_notes if note.is_favorite)
        latest_note = active_notes[0] if active_notes else None

        return render_template(
            "dashboard.html",
            notes=user_notes,
            latest_note=latest_note,
            category_counts=category_counts,
            total_notes=len(active_notes),
            notes_count=len(active_notes),
            favorites_count=favorites_count,
            hidden_count=len(hidden_notes),
            active_categories=len(category_counts),
            categories_count=len(ALLOWED_CATEGORIES),
            selected_category=selected_category,
            active_view=active_view,
        )


@app.route("/notes/<int:note_id>/edit", methods=["POST"])
def edit_note(note_id):
    if not session.get("user_id"):
        flash("Please sign in to continue.", "error")
        return redirect(url_for("login"))

    note = Note.query.filter_by(id=note_id, user_id=session["user_id"]).first_or_404()
    title = request.form.get("title", "").strip()
    category = normalize_category(request.form.get("category", "Others"))
    content = request.form.get("content", "").strip()

    if not title or not content:
        flash("Title and content are required.", "error")
        return redirect(url_for("dashboard"))

    note.title = title
    note.category = category
    note.content = content
    db.session.commit()

    flash("Note updated successfully!", "success")
    return redirect(url_for("dashboard"))


@app.route("/notes/<int:note_id>/archive", methods=["POST"])
def toggle_archive(note_id):
    if not session.get("user_id"):
        flash("Please sign in to continue.", "error")
        return redirect(url_for("login"))

    note = Note.query.filter_by(id=note_id, user_id=session["user_id"]).first_or_404()
    note.is_archived = not note.is_archived
    db.session.commit()

    if note.is_archived:
        flash("Note hidden from view. You can restore it from Hidden.", "success")
    else:
        flash("Note restored to your notes!", "success")
    return redirect(url_for("dashboard"))


@app.route("/notes/<int:note_id>/delete", methods=["POST"])
def delete_note(note_id):
    if not session.get("user_id"):
        flash("Please sign in to continue.", "error")
        return redirect(url_for("login"))

    note = Note.query.filter_by(id=note_id, user_id=session["user_id"]).first_or_404()
    db.session.delete(note)
    db.session.commit()

    flash("Note deleted permanently.", "success")
    return redirect(url_for("dashboard"))


@app.route("/notes/<int:note_id>/favorite", methods=["POST"])
def toggle_favorite(note_id):
    if not session.get("user_id"):
        if request.headers.get("X-Requested-With") == "XMLHttpRequest":
            return jsonify({"error": "Unauthorized"}), 401
        return redirect(url_for("login"))

    note = Note.query.filter_by(id=note_id, user_id=session["user_id"]).first_or_404()
    note.is_favorite = not note.is_favorite
    db.session.commit()

    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        return jsonify({"is_favorite": note.is_favorite})

    return redirect(url_for("dashboard"))


@app.route("/settings/profile", methods=["POST"])
def update_profile():
    if not session.get("user_id"):
        flash("Please sign in to continue.", "error")
        return redirect(url_for("login"))

    name = request.form.get("name", "").strip()
    if not name:
        flash("Username cannot be empty.", "error")
        return redirect(url_for("dashboard", view="settings"))

    existing = User.query.filter(User.name == name, User.id != session["user_id"]).first()
    if existing:
        flash("That username is already taken.", "error")
        return redirect(url_for("dashboard", view="settings"))

    user = db.session.get(User, session["user_id"])
    if not user:
        session.clear()
        return redirect(url_for("login"))

    user.name = name
    db.session.commit()
    session["user_name"] = user.name

    flash("Profile updated successfully!", "success")
    return redirect(url_for("dashboard", view="settings"))


@app.route("/settings/password", methods=["POST"])
def change_password():
    if not session.get("user_id"):
        flash("Please sign in to continue.", "error")
        return redirect(url_for("login"))

    current_password = request.form.get("current_password", "")
    new_password = request.form.get("new_password", "")
    confirm_password = request.form.get("confirm_password", "")

    if not current_password or not new_password or not confirm_password:
        flash("All password fields are required.", "error")
        return redirect(url_for("dashboard", view="settings"))

    user = db.session.get(User, session["user_id"])
    if not user or not check_password_hash(user.password, current_password):
        flash("Current password is incorrect.", "error")
        return redirect(url_for("dashboard", view="settings"))

    if len(new_password) < 8:
        flash("New password must be at least 8 characters.", "error")
        return redirect(url_for("dashboard", view="settings"))

    if new_password != confirm_password:
        flash("New passwords do not match.", "error")
        return redirect(url_for("dashboard", view="settings"))

    user.password = generate_password_hash(new_password)
    db.session.commit()

    flash("Password updated successfully!", "success")
    return redirect(url_for("dashboard", view="settings"))



@app.route("/logout")
def logout():
    session.clear()
    flash("You have been signed out.", "success")
    return redirect(url_for("login"))


@app.errorhandler(404)
def page_not_found(error):
    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        return jsonify({"error": "Not found"}), 404
    return render_template(
        "error.html",
        code=404,
        title="Page not found",
        message="The page or note you are looking for does not exist or may have been moved.",
    ), 404


@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        return jsonify({"error": "Internal server error"}), 500
    return render_template(
        "error.html",
        code=500,
        title="Something went wrong",
        message="An unexpected error occurred on our end. Please try again shortly.",
    ), 500


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG", "1") == "1")
