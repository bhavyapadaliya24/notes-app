import os
import unittest

os.environ["DATABASE_URL"] = "sqlite:///:memory:"

from app import app
from models import db, User, Note, SiteStats, Visitor


class NoteifyTestCase(unittest.TestCase):
    def setUp(self):
        app.config["TESTING"] = True
        self.client = app.test_client()
        with app.app_context():
            db.drop_all()
            db.create_all()

    def tearDown(self):
        with app.app_context():
            db.session.remove()
            db.drop_all()

    def register_and_login(self, name="alice", email="alice@example.com", password="password123"):
        self.client.post(
            "/register",
            data={
                "name": name,
                "email": email,
                "password": password,
                "confirm_password": password,
            },
        )
        return self.client.post(
            "/login",
            data={"identifier": name, "password": password},
            follow_redirects=False,
        )

    def test_public_pages_and_assets(self):
        for path in ["/", "/register", "/login", "/static/style.css", "/static/dashboard.css", "/static/dashboard.js"]:
            res = self.client.get(path)
            self.assertEqual(res.status_code, 200, f"Expected 200 for {path}")
            res.close()

    def test_auth_flow_username_email_and_logout(self):
        res_reg = self.client.post(
            "/register",
            data={
                "name": "bob",
                "email": "bob@example.com",
                "password": "password123",
                "confirm_password": "password123",
            },
            follow_redirects=False,
        )
        self.assertEqual(res_reg.status_code, 302)
        self.assertIn("/login", res_reg.location)

        with app.app_context():
            user = User.query.filter_by(email="bob@example.com").first()
            self.assertIsNotNone(user)
            self.assertNotEqual(user.password, "password123")

        res_login = self.client.post("/login", data={"identifier": "bob", "password": "password123", "remember": "1"})
        self.assertEqual(res_login.status_code, 302)
        self.assertIn("/dashboard", res_login.location)
        self.assertIn("Expires=", res_login.headers.get("Set-Cookie", ""))

        self.client.get("/logout")
        res_email_login = self.client.post("/login", data={"identifier": "BOB@example.com", "password": "password123"})
        self.assertEqual(res_email_login.status_code, 302)
        self.assertIn("/dashboard", res_email_login.location)
        self.assertNotIn("Expires=", res_email_login.headers.get("Set-Cookie", ""))

    def test_dashboard_requires_auth_and_handles_stale_session(self):
        res = self.client.get("/dashboard", follow_redirects=False)
        self.assertEqual(res.status_code, 302)
        self.assertIn("/login", res.location)

        with self.client.session_transaction() as sess:
            sess["user_id"] = 99999
        res_stale = self.client.get("/dashboard", follow_redirects=False)
        self.assertEqual(res_stale.status_code, 302)
        self.assertIn("/login", res_stale.location)

    def test_note_crud_favorite_archive_and_isolation(self):
        self.register_and_login("alice", "alice@example.com", "password123")

        self.client.post("/dashboard", data={"title": "Note A", "category": "Work", "content": "First body"})
        self.client.post("/dashboard", data={"title": "Note B", "category": "InvalidCat", "content": "Second body"})

        with app.app_context():
            note_a = Note.query.filter_by(title="Note A").first()
            note_b = Note.query.filter_by(title="Note B").first()
            self.assertIsNotNone(note_a)
            self.assertEqual(note_b.category, "Others")
            note_a_id = note_a.id

        res_fav = self.client.post(f"/notes/{note_a_id}/favorite", headers={"X-Requested-With": "XMLHttpRequest"})
        self.assertEqual(res_fav.status_code, 200)
        self.assertEqual(res_fav.get_json(), {"is_favorite": True})

        self.client.post(f"/notes/{note_a_id}/edit", data={"title": "Note A Edited", "category": "Ideas", "content": "Updated body"})
        with app.app_context():
            updated = db.session.get(Note, note_a_id)
            self.assertEqual(updated.title, "Note A Edited")
            self.assertEqual(updated.category, "Ideas")

        self.client.post(f"/notes/{note_a_id}/archive")
        with app.app_context():
            self.assertTrue(db.session.get(Note, note_a_id).is_archived)
        self.client.post(f"/notes/{note_a_id}/archive")
        with app.app_context():
            self.assertFalse(db.session.get(Note, note_a_id).is_archived)

        self.client.get("/logout")
        self.register_and_login("eve", "eve@example.com", "password123")
        self.assertEqual(self.client.post(f"/notes/{note_a_id}/delete").status_code, 404)
        self.assertEqual(self.client.post(f"/notes/{note_a_id}/edit", data={"title": "Hack", "content": "No"}).status_code, 404)
        self.assertEqual(self.client.post(f"/notes/{note_a_id}/favorite").status_code, 404)

        self.client.get("/logout")
        self.client.post("/login", data={"identifier": "alice", "password": "password123"})
        self.client.post(f"/notes/{note_a_id}/delete")
        with app.app_context():
            self.assertIsNone(db.session.get(Note, note_a_id))

    def test_settings_profile_and_password(self):
        self.register_and_login("charlie", "charlie@example.com", "password123")
        self.client.post("/settings/profile", data={"name": "charlie_new"})
        res_bad = self.client.post(
            "/settings/password",
            data={"current_password": "wrong", "new_password": "newpassword123", "confirm_password": "newpassword123"},
            follow_redirects=True,
        )
        self.assertIn(b"Current password is incorrect.", res_bad.data)

        self.client.post(
            "/settings/password",
            data={"current_password": "password123", "new_password": "newpassword123", "confirm_password": "newpassword123"},
        )
        self.client.get("/logout")
        res_login = self.client.post("/login", data={"identifier": "charlie_new", "password": "newpassword123"})
        self.assertEqual(res_login.status_code, 302)
        self.assertIn("/dashboard", res_login.location)

    def test_404_error_page(self):
        res = self.client.get("/nonexistent-route")
        self.assertEqual(res.status_code, 404)
        self.assertIn(b"Page not found", res.data)

    def test_visitor_counts_accuracy(self):
        # Visitor 1 opens home page twice
        r1 = self.client.get("/")
        self.assertEqual(r1.status_code, 200)
        self.assertIn(b'id="uniqueVisitorsCount">1<', r1.data)
        self.assertIn(b'id="totalVisitsCount">1<', r1.data)

        r2 = self.client.get("/")
        self.assertIn(b'id="uniqueVisitorsCount">1<', r2.data)
        self.assertIn(b'id="totalVisitsCount">2<', r2.data)

        # Even after logging in and logging out, Visitor 1 stays 1 unique visitor
        self.register_and_login("vis1", "vis1@example.com", "password123")
        self.client.get("/logout")
        r3 = self.client.get("/")
        self.assertIn(b'id="uniqueVisitorsCount">1<', r3.data)
        self.assertIn(b'id="totalVisitsCount">3<', r3.data)

        # Visitor 2 (separate browser/client) opens home page twice
        client2 = app.test_client()
        r4 = client2.get("/")
        self.assertIn(b'id="uniqueVisitorsCount">2<', r4.data)
        self.assertIn(b'id="totalVisitsCount">4<', r4.data)

        r5 = client2.get("/")
        self.assertIn(b'id="uniqueVisitorsCount">2<', r5.data)
        self.assertIn(b'id="totalVisitsCount">5<', r5.data)

        with app.app_context():
            stats = db.session.get(SiteStats, 1)
            self.assertEqual(stats.unique_visitors, 2)
            self.assertEqual(stats.total_visits, 5)
            self.assertEqual(Visitor.query.count(), 2)


if __name__ == "__main__":
    unittest.main()
