from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)

    notes = db.relationship("Note", backref="user", lazy=True)

    def __init__(self, name: str, email: str, password: str) -> None:
        self.name = name
        self.email = email
        self.password = password


class Note(db.Model):
    __tablename__ = "notes"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50), nullable=False, default="Others")
    content = db.Column(db.Text, nullable=False)
    is_favorite = db.Column(db.Boolean, nullable=False, default=False)
    is_archived = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    def __init__(self, title: str, content: str, user_id: int, category: str = "Others", is_favorite: bool = False, is_archived: bool = False) -> None:
        self.title = title
        self.category = category
        self.content = content
        self.user_id = user_id
        self.is_favorite = is_favorite
        self.is_archived = is_archived


class SiteStats(db.Model):
    __tablename__ = "site_stats"

    id = db.Column(db.Integer, primary_key=True)
    total_visits = db.Column(db.Integer, nullable=False, default=0)
    unique_visitors = db.Column(db.Integer, nullable=False, default=0)

    def __init__(self, id: int = 1, total_visits: int = 0, unique_visitors: int = 0) -> None:
        self.id = id
        self.total_visits = total_visits
        self.unique_visitors = unique_visitors


class Visitor(db.Model):
    __tablename__ = "visitors"

    id = db.Column(db.Integer, primary_key=True)
    visitor_key = db.Column(db.String(64), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, visitor_key: str) -> None:
        self.visitor_key = visitor_key
