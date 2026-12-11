"""Create or rotate the portfolio administrator without echoing its password."""

import getpass
import hmac
import os

import bcrypt

from main import AdminBootstrapState, SessionLocal, User


def main() -> None:
    username = os.getenv("ADMIN_USERNAME", "").strip() or input(
        "Usuario administrador: "
    ).strip()
    if not username:
        raise SystemExit("El usuario administrador no puede estar vacío.")

    password = getpass.getpass("Nueva contraseña (mínimo 14 caracteres): ")
    confirmation = getpass.getpass("Confirma la contraseña: ")
    if not hmac.compare_digest(password, confirmation):
        raise SystemExit("Las contraseñas no coinciden.")

    if len(password) < 14 or len(password.encode("utf-8")) > 72:
        raise SystemExit("La contraseña debe tener entre 14 y 72 bytes.")

    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.username == username).first()
        password_hash = bcrypt.hashpw(
            password.encode("utf-8"), bcrypt.gensalt()
        ).decode("utf-8")

        if admin is None:
            admin = User(username=username, hashed_password=password_hash)
            db.add(admin)
        else:
            admin.hashed_password = password_hash

        bootstrap_state = (
            db.query(AdminBootstrapState).filter(AdminBootstrapState.id == 1).first()
        )
        if bootstrap_state is None:
            db.add(AdminBootstrapState(id=1, consumed=True))
        else:
            bootstrap_state.consumed = True

        # Remove the account created by the old public seed when rotating to a
        # new username. The old migration must not recreate it.
        if username != "Berbeny":
            db.query(User).filter(User.username == "Berbeny").delete(
                synchronize_session=False
            )

        db.commit()
        print(f"Administrador '{username}' creado o actualizado correctamente.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
