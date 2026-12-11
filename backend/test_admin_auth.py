import os
import unittest
from unittest.mock import patch

import bcrypt
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from starlette.requests import Request

from create_admin import main as create_admin
from main import (
    AdminBootstrapState,
    Base,
    User,
    bootstrap_admin,
    create_admin_user,
    get_admin_bootstrap_status,
)


class AdminProvisioningTest(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(bind=self.engine)
        self.session_factory = sessionmaker(bind=self.engine)
        with self.session_factory() as db:
            db.add(
                User(
                    username="Berbeny",
                    hashed_password=bcrypt.hashpw(
                        b"legacy-password", bcrypt.gensalt()
                    ).decode("utf-8"),
                )
            )
            db.commit()

    def tearDown(self):
        self.engine.dispose()

    def make_request(self):
        return Request(
            {
                "type": "http",
                "http_version": "1.1",
                "method": "POST",
                "scheme": "http",
                "path": "/admin/bootstrap",
                "raw_path": b"/admin/bootstrap",
                "query_string": b"",
                "headers": [],
                "client": ("127.0.0.1", 12345),
                "server": ("testserver", 80),
            }
        )

    def test_creates_admin_hashes_password_and_removes_legacy_account(self):
        password = "a-unique-password-123"
        with (
            patch.dict(os.environ, {"ADMIN_USERNAME": "portfolio-owner"}),
            patch("create_admin.SessionLocal", self.session_factory),
            patch("create_admin.getpass.getpass", side_effect=[password, password]),
        ):
            create_admin()

        with self.session_factory() as db:
            admin = db.query(User).filter_by(username="portfolio-owner").one()
            self.assertTrue(
                bcrypt.checkpw(password.encode("utf-8"), admin.hashed_password.encode("utf-8"))
            )
            self.assertIsNone(db.query(User).filter_by(username="Berbeny").first())
            self.assertTrue(
                db.query(AdminBootstrapState).filter_by(id=1, consumed=True).one()
            )

    def test_rejects_mismatched_password_confirmation(self):
        with (
            patch.dict(os.environ, {"ADMIN_USERNAME": "portfolio-owner"}),
            patch("create_admin.SessionLocal", self.session_factory),
            patch(
                "create_admin.getpass.getpass",
                side_effect=["a-unique-password-123", "a-different-password-456"],
            ),
        ):
            with self.assertRaises(SystemExit):
                create_admin()

        with self.session_factory() as db:
            self.assertIsNone(db.query(User).filter_by(username="portfolio-owner").first())
            self.assertIsNotNone(db.query(User).filter_by(username="Berbeny").first())

    def test_bootstrap_is_one_time_and_returns_a_login_token(self):
        password = "bootstrap-password-123"
        with patch("main.ADMIN_BOOTSTRAP_KEY", "k" * 48):
            with self.session_factory() as db:
                result = bootstrap_admin(
                    request=self.make_request(),
                    username="portfolio-owner",
                    password=password,
                    password_confirm=password,
                    bootstrap_key="k" * 48,
                    db=db,
                )
                self.assertIn("access_token", result)

            with self.session_factory() as db:
                self.assertFalse(get_admin_bootstrap_status(db)["available"])
                with self.assertRaises(HTTPException) as error:
                    bootstrap_admin(
                        request=self.make_request(),
                        username="another-admin",
                        password=password,
                        password_confirm=password,
                        bootstrap_key="k" * 48,
                        db=db,
                    )
                self.assertEqual(error.exception.status_code, 409)

    def test_admin_can_create_another_account(self):
        with self.session_factory() as db:
            owner = User(username="owner", hashed_password="existing-hash")
            db.add(owner)
            db.commit()
            result = create_admin_user(
                username="editor-account",
                password="a-unique-password-123",
                password_confirm="a-unique-password-123",
                current_user=owner,
                db=db,
            )
            self.assertEqual(result["username"], "editor-account")
            editor = db.query(User).filter_by(username="editor-account").one()
            self.assertTrue(
                bcrypt.checkpw(
                    b"a-unique-password-123", editor.hashed_password.encode("utf-8")
                )
            )


if __name__ == "__main__":
    unittest.main()
