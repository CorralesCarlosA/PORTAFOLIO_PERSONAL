from fastapi import FastAPI, Depends, HTTPException, Request, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import (
    create_engine,
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    Table,
    Boolean,
    inspect,
    text,
    UniqueConstraint,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import declarative_base, sessionmaker, Session, relationship
from datetime import datetime, timedelta
from typing import Optional
from collections import defaultdict, deque
from threading import Lock
from time import monotonic
from math import ceil
from secrets import token_urlsafe
from uuid import uuid4
import hashlib
import hmac
import re
from jose import JWTError, jwt
import bcrypt
import os
import shutil
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi.responses import RedirectResponse, FileResponse

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./portfolio.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

IS_PRODUCTION = os.getenv("ENVIRONMENT", "").lower() in ("production", "prod") or os.getenv("RENDER", "").lower() == "true"
SECRET_KEY = os.getenv("SECRET_KEY", "").strip()
if IS_PRODUCTION and not SECRET_KEY:
    raise RuntimeError("SECRET_KEY debe configurarse antes de iniciar en producción.")
if SECRET_KEY == "development-only-secret-change-me":
    raise RuntimeError("La clave de desarrollo ya conocida no se puede usar.")
if SECRET_KEY and len(SECRET_KEY.encode("utf-8")) < 32:
    raise RuntimeError("SECRET_KEY debe tener al menos 32 bytes.")
if not SECRET_KEY:
    SECRET_KEY = token_urlsafe(48)
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = max(1, int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")))
ADMIN_BOOTSTRAP_KEY = os.getenv("ADMIN_BOOTSTRAP_KEY", "").strip()
if ADMIN_BOOTSTRAP_KEY and len(ADMIN_BOOTSTRAP_KEY.encode("utf-8")) < 32:
    raise RuntimeError("ADMIN_BOOTSTRAP_KEY debe tener al menos 32 bytes.")

engine_kwargs = {}
if "sqlite" in DATABASE_URL:
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Configuración de Correo Electrónico
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
DEFAULT_ADMIN_EMAIL = os.getenv("ALERT_EMAIL", "carlos1999corrales@gmail.com")


def send_notification_email(
    sender_email: str,
    subject_prefix: str,
    message_body: str,
    target_email: Optional[str] = None,
) -> bool:
    recipient = target_email or DEFAULT_ADMIN_EMAIL
    if not SMTP_USER or not SMTP_PASSWORD:
        print(
            f"[Aviso Email] Credenciales SMTP no configuradas. Mensaje de {sender_email} almacenado en BD para revisión en panel."
        )
        return False
    try:
        msg = MIMEMultipart()
        msg["From"] = SMTP_USER
        msg["To"] = recipient
        msg["Subject"] = f"{subject_prefix} - Portafolio Web"
        msg["Reply-To"] = sender_email

        body = (
            f"Has recibido un nuevo mensaje a través de tu Portafolio Web:\n\n"
            f"Remitente: {sender_email}\n"
            f"Asunto / Contexto: {subject_prefix}\n\n"
            f"Mensaje:\n{message_body}\n\n"
            f"--------------------------------------------------\n"
            f"Enviado el {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
        )
        msg.attach(MIMEText(body, "plain", "utf-8"))

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(SMTP_USER, recipient, msg.as_string())
        print(f"[Email Éxito] Notificación enviada a {recipient}")
        return True
    except Exception as e:
        print(f"[Email Error] No se pudo enviar el correo: {e}")
        return False


def parse_bool(val) -> bool:
    if isinstance(val, bool):
        return val
    if isinstance(val, (int, float)):
        return bool(val)
    if isinstance(val, str):
        return val.strip().lower() in ("true", "1", "t", "yes", "si")
    return False


DEFAULT_OPERATION_TAGS = [
    "Web",
    "Análisis de Datos",
    "Robótica",
    "Móvil",
    "Backend / API",
    "IA & Automatización",
    "IoT / Hardware",
    "Desktop",
    "Cloud / DevOps",
]

DEFAULT_CATEGORY_NAMES = [
    "Páginas Web",
    "Análisis de Datos",
    "Aplicaciones Móviles",
]


def parse_tags(raw_tags: Optional[str]) -> list[str]:
    if not raw_tags:
        return []
    items: list[str]
    stripped = raw_tags.strip()
    if stripped.startswith("[") and stripped.endswith("]"):
        import json

        try:
            parsed = json.loads(stripped)
            items = [str(item) for item in parsed] if isinstance(parsed, list) else []
        except Exception:
            items = stripped.split(",")
    else:
        items = stripped.split(",")

    seen = set()
    result = []
    for item in items:
        clean = " ".join(item.strip().split())
        if not clean:
            continue
        key = clean.lower()
        if key not in seen:
            seen.add(key)
            result.append(clean)
    return result


def serialize_tags(raw_tags: Optional[str]) -> str:
    return ", ".join(parse_tags(raw_tags))


def serialize_project(p: "Project", default_category_name: str = "") -> dict:
    return {
        "id": p.id,
        "title": p.title,
        "description": p.description,
        "problem_document": p.problem_document or "",
        "repository_url": p.repository_url or "",
        "image_url": p.image_url or "",
        "category_id": p.category_id,
        "category_name": p.category.name if p.category else default_category_name,
        "votes_count": p.votes_count or 0,
        "is_active": p.is_active,
        "is_idea": bool(p.is_idea),
        "live_url": p.live_url or "",
        "impact_statement": p.impact_statement or "",
        "architecture_image_url": p.architecture_image_url or "",
        "lessons_learned": p.lessons_learned or "",
        "tags": parse_tags(getattr(p, "tags", "")),
        "media": [
            {"id": m.id, "file_path": m.file_path, "media_type": m.media_type}
            for m in p.media
        ],
        "technologies": [
            {"id": t.id, "name": t.name, "icon_url": t.icon_url}
            for t in p.technologies
        ],
        "comments": [
            {"id": c.id, "author": c.author, "content": c.content}
            for c in p.comments
        ],
    }


# --- MODELOS ORM ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)


class AdminBootstrapState(Base):
    __tablename__ = "admin_bootstrap_state"
    id = Column(Integer, primary_key=True)
    consumed = Column(Boolean, nullable=False, default=False)


class Profile(Base):
    __tablename__ = "profile"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, default="Carlos Andres Corrales Diaz")
    headline = Column(
        String,
        default="Ingeniería de Sistemas | Desarrollador Backend Python | APIs REST ꞏ Automatización IA",
    )
    bio = Column(
        Text,
        default="Desarrollador enfocado en desarrollo backend con Python, diseño y construcción de APIs RESTful, arquitecturas modulares, gestión de bases de datos relacionales y automatización con Inteligencia Artificial.",
    )
    avatar_url = Column(String, default="https://github.com/CorralesCarlosA.png")
    is_available = Column(Boolean, default=True)
    email = Column(String, default="carlos1999corrales@gmail.com")
    phone = Column(String, default="+57 310 715 5767")
    linkedin_url = Column(
        String,
        default="https://www.linkedin.com/in/carlos-andres-corrales-diaz-0425aa3b0/",
    )
    github_url = Column(
        String, default="https://github.com/CorralesCarlosA?tab=repositories"
    )
    location = Column(String, default="Quibdó - Chocó - Colombia")
    career_start_year = Column(Integer, default=2022)
    experience_years = Column(Integer, default=3)
    skills = Column(
        Text,
        default="Python, FastAPI, Django REST Framework, APIs RESTful, PostgreSQL, SQLite, Git, Automatización IA, React Native, JavaScript",
    )
    cv_url = Column(String, default="")
    practices = Column(Text, default="CI/CD, Clean Architecture, SOLID, Testing TDD")
    trajectory = Column(
        Text,
        default="Desarrollo de software continuo desde 2022, enfocado en la construcción de arquitecturas backend confiables, diseño de APIs RESTful y optimización de flujos de datos e integración con inteligencia artificial.",
    )


class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    projects = relationship("Project", back_populates="category")


project_technologies = Table(
    "project_technologies",
    Base.metadata,
    Column(
        "project_id",
        Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        primary_key=True,
    ),
    Column(
        "technology_id",
        Integer,
        ForeignKey("technologies.id", ondelete="CASCADE"),
        primary_key=True,
    ),
)


class Technology(Base):
    __tablename__ = "technologies"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    icon_url = Column(String, nullable=False)


class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    problem_document = Column(Text)
    repository_url = Column(String, nullable=False, default="")
    image_url = Column(String, default="")
    category_id = Column(Integer, ForeignKey("categories.id"))
    votes_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    is_idea = Column(Boolean, default=False)
    live_url = Column(String, default="")
    impact_statement = Column(String, default="")
    architecture_image_url = Column(String, default="")
    lessons_learned = Column(Text, default="")
    tags = Column(Text, default="")
    contribution = Column(Text, default="")

    category = relationship("Category", back_populates="projects")
    media = relationship("Media", back_populates="project", cascade="all, delete")
    comments = relationship("Comment", back_populates="project", cascade="all, delete")
    technologies = relationship("Technology", secondary=project_technologies)
    votes = relationship("ProjectVote", back_populates="project", cascade="all, delete")


class Media(Base):
    __tablename__ = "media"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    file_path = Column(String, nullable=False)
    media_type = Column(String, nullable=False)
    project = relationship("Project", back_populates="media")


class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    author = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    project = relationship("Project", back_populates="comments")


class PrivateMessage(Base):
    __tablename__ = "private_messages"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    sender_email = Column(String, nullable=False)
    message = Column(Text, nullable=False)


class ProjectVote(Base):
    __tablename__ = "project_votes"
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    voter_hash = Column(String(64), nullable=False)
    __table_args__ = (UniqueConstraint("project_id", "voter_hash", name="uq_project_vote_voter"),)
    project = relationship("Project", back_populates="votes")


Base.metadata.create_all(bind=engine)


def auto_migrate():
    try:
        inspector = inspect(engine)
        if inspector.has_table("profile"):
            p_cols = [c["name"] for c in inspector.get_columns("profile")]
            with engine.begin() as conn:
                if "career_start_year" not in p_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE profile ADD COLUMN career_start_year INTEGER DEFAULT 2022"
                        )
                    )
                if "experience_years" not in p_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE profile ADD COLUMN experience_years INTEGER DEFAULT 3"
                        )
                    )
                if "skills" not in p_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE profile ADD COLUMN skills TEXT DEFAULT 'Python, FastAPI, Django REST Framework, APIs RESTful, PostgreSQL, SQLite, Git, Automatización IA, React Native, JavaScript'"
                        )
                    )
                if "cv_url" not in p_cols:
                    conn.execute(
                        text("ALTER TABLE profile ADD COLUMN cv_url TEXT DEFAULT ''")
                    )
                if "practices" not in p_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE profile ADD COLUMN practices TEXT DEFAULT 'CI/CD, Clean Architecture, SOLID, Testing TDD'"
                        )
                    )
                if "trajectory" not in p_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE profile ADD COLUMN trajectory TEXT DEFAULT 'Desarrollo de software continuo desde 2022, enfocado en la construcción de arquitecturas backend confiables, diseño de APIs RESTful y optimización de flujos de datos e integración con inteligencia artificial.'"
                        )
                    )

        if inspector.has_table("projects"):
            proj_cols = [c["name"] for c in inspector.get_columns("projects")]
            with engine.begin() as conn:
                if "is_idea" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN is_idea BOOLEAN DEFAULT 0"
                        )
                    )
                if "image_url" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN image_url TEXT DEFAULT ''"
                        )
                    )
                if "live_url" not in proj_cols:
                    conn.execute(
                        text("ALTER TABLE projects ADD COLUMN live_url TEXT DEFAULT ''")
                    )
                if "impact_statement" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN impact_statement TEXT DEFAULT ''"
                        )
                    )
                if "architecture_image_url" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN architecture_image_url TEXT DEFAULT ''"
                        )
                    )
                if "lessons_learned" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN lessons_learned TEXT DEFAULT ''"
                        )
                    )
                if "tags" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN tags TEXT DEFAULT ''"
                        )
                    )
                if "contribution" not in proj_cols:
                    conn.execute(
                        text(
                            "ALTER TABLE projects ADD COLUMN contribution TEXT DEFAULT ''"
                        )
                    )
    except Exception as e:
        print("Auto-migrate note:", e)


auto_migrate()


def ensure_default_categories() -> None:
    db = SessionLocal()
    try:
        existing_names = {
            name for (name,) in db.query(Category.name).filter(
                Category.name.in_(DEFAULT_CATEGORY_NAMES)
            ).all()
        }
        db.add_all(
            Category(name=name)
            for name in DEFAULT_CATEGORY_NAMES
            if name not in existing_names
        )
        db.commit()
    finally:
        db.close()


ensure_default_categories()

app = FastAPI(title="Portfolio API")

DEFAULT_CORS_ORIGINS = [
    "https://corralescarlosa.github.io",
    "http://localhost:19006",
    "http://localhost:8081",
    "http://127.0.0.1:19006",
    "http://127.0.0.1:8081",
]
configured_origins = os.getenv("CORS_ORIGINS", "").strip()
if IS_PRODUCTION and not configured_origins:
    raise RuntimeError("CORS_ORIGINS debe listar los dominios del frontend en producción.")
ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in (configured_origins.split(",") if configured_origins else DEFAULT_CORS_ORIGINS)
    if origin.strip()
]
if IS_PRODUCTION and "*" in ALLOWED_ORIGINS:
    raise RuntimeError("CORS_ORIGINS no puede permitir todos los dominios en producción.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- AUTENTICACIÓN ---
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")


def verify_password(plain_password, hashed_password):
    try:
        password_bytes = plain_password.encode("utf-8")
        if len(password_bytes) > 72:
            return False
        return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))
    except (AttributeError, TypeError, ValueError):
        return False


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)
):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Token inválido")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token inválido")
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    return user


LOGIN_WINDOW_SECONDS = 15 * 60
LOGIN_MAX_ATTEMPTS = 5
login_attempts = defaultdict(deque)
login_attempts_lock = Lock()


def enforce_login_limit(client_key: str) -> None:
    now = monotonic()
    with login_attempts_lock:
        attempts = login_attempts[client_key]
        while attempts and now - attempts[0] >= LOGIN_WINDOW_SECONDS:
            attempts.popleft()
        if len(attempts) >= LOGIN_MAX_ATTEMPTS:
            retry_after = max(1, ceil(LOGIN_WINDOW_SECONDS - (now - attempts[0])))
            raise HTTPException(
                status_code=429,
                detail="Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
                headers={"Retry-After": str(retry_after)},
            )


def record_failed_login(client_key: str) -> None:
    now = monotonic()
    with login_attempts_lock:
        if len(login_attempts) >= 1024:
            for key, attempts in list(login_attempts.items()):
                while attempts and now - attempts[0] >= LOGIN_WINDOW_SECONDS:
                    attempts.popleft()
                if not attempts:
                    login_attempts.pop(key, None)
        login_attempts[client_key].append(now)


def clear_login_attempts(client_key: str) -> None:
    with login_attempts_lock:
        login_attempts.pop(client_key, None)


@app.post("/token")
def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    client_key = request.client.host if request.client else "unknown"
    enforce_login_limit(client_key)
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        record_failed_login(client_key)
        raise HTTPException(status_code=400, detail="Usuario o contraseña incorrectos")
    clear_login_attempts(client_key)
    token = create_access_token(data={"sub": user.username})
    return {"access_token": token, "token_type": "bearer"}


ADMIN_USERNAME_PATTERN = re.compile(r"^[A-Za-z0-9._-]{3,32}$")


def prepare_admin_user(username: str, password: str, password_confirm: str) -> User:
    username = username.strip()
    if not ADMIN_USERNAME_PATTERN.fullmatch(username):
        raise HTTPException(
            status_code=400,
            detail="El usuario debe tener entre 3 y 32 caracteres: letras, números, punto, guion o guion bajo.",
        )
    if not hmac.compare_digest(password, password_confirm):
        raise HTTPException(status_code=400, detail="Las contraseñas no coinciden.")
    password_bytes = password.encode("utf-8")
    if len(password) < 14 or len(password_bytes) > 72:
        raise HTTPException(
            status_code=400,
            detail="La contraseña debe tener al menos 14 caracteres y no superar 72 bytes.",
        )
    password_hash = bcrypt.hashpw(password_bytes, bcrypt.gensalt()).decode("utf-8")
    return User(username=username, hashed_password=password_hash)


@app.get("/admin/bootstrap/status")
def get_admin_bootstrap_status(db: Session = Depends(get_db)):
    state = (
        db.query(AdminBootstrapState)
        .filter(AdminBootstrapState.id == 1)
        .first()
    )
    return {
        "available": bool(ADMIN_BOOTSTRAP_KEY and not (state and state.consumed))
    }


@app.post("/admin/bootstrap", status_code=201)
def bootstrap_admin(
    request: Request,
    username: str = Form(...),
    password: str = Form(...),
    password_confirm: str = Form(...),
    bootstrap_key: str = Form(...),
    db: Session = Depends(get_db),
):
    if not ADMIN_BOOTSTRAP_KEY:
        raise HTTPException(status_code=404, detail="La configuración inicial está deshabilitada.")

    client_key = request.client.host if request.client else "unknown"
    enforce_login_limit(client_key)
    state = (
        db.query(AdminBootstrapState)
        .filter(AdminBootstrapState.id == 1)
        .with_for_update()
        .first()
    )
    if state and state.consumed:
        raise HTTPException(status_code=409, detail="La configuración inicial ya fue utilizada.")
    if not hmac.compare_digest(bootstrap_key, ADMIN_BOOTSTRAP_KEY):
        record_failed_login(client_key)
        raise HTTPException(status_code=403, detail="Clave de configuración incorrecta.")

    new_user = prepare_admin_user(username, password, password_confirm)
    if db.query(User.id).filter(User.username == new_user.username).first():
        raise HTTPException(status_code=409, detail="Ese nombre de usuario ya existe.")

    if state is None:
        state = AdminBootstrapState(id=1, consumed=True)
        db.add(state)
    else:
        state.consumed = True
    db.add(new_user)
    if new_user.username != "Berbeny":
        db.query(User).filter(User.username == "Berbeny").delete(
            synchronize_session=False
        )

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="La cuenta ya existe o la configuración inicial acaba de completarse.",
        ) from exc

    clear_login_attempts(client_key)
    return {
        "access_token": create_access_token(data={"sub": new_user.username}),
        "token_type": "bearer",
    }


@app.post("/admin/users", status_code=201)
def create_admin_user(
    username: str = Form(...),
    password: str = Form(...),
    password_confirm: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    new_user = prepare_admin_user(username, password, password_confirm)
    if db.query(User.id).filter(User.username == new_user.username).first():
        raise HTTPException(status_code=409, detail="Ese nombre de usuario ya existe.")

    db.add(new_user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Ese nombre de usuario ya existe.") from exc
    return {"username": new_user.username}


# --- ENDPOINTS PÚBLICOS DE PERFIL Y PROYECTOS ---
@app.get("/profile")
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(Profile).first()
    if not profile:
        profile = Profile()
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return {
        "id": profile.id,
        "full_name": profile.full_name or "Carlos Andrés Corrales Díaz",
        "headline": profile.headline
        or "Ingeniería de Sistemas | Desarrollador Backend Python | APIs REST ꞏ Automatización IA",
        "bio": profile.bio
        or "Desarrollador enfocado en desarrollo backend con Python, diseño y construcción de APIs RESTful, arquitecturas modulares, gestión de bases de datos relacionales y automatización con Inteligencia Artificial.",
        "avatar_url": profile.avatar_url or "https://github.com/CorralesCarlosA.png",
        "is_available": profile.is_available
        if profile.is_available is not None
        else True,
        "email": profile.email or "carlos1999corrales@gmail.com",
        "phone": profile.phone or "+57 310 715 5767",
        "linkedin_url": profile.linkedin_url or "https://www.linkedin.com/in/carlos-andres-corrales-diaz-0425aa3b0/",
        "github_url": profile.github_url or "https://github.com/CorralesCarlosA?tab=repositories",
        "location": profile.location or "Quibdó - Chocó - Colombia",
        "career_start_year": profile.career_start_year or 2022,
        "experience_years": profile.experience_years or 3,
        "skills": profile.skills
        or "Python, FastAPI, Django REST Framework, APIs RESTful, PostgreSQL, SQLite, Git, Automatización IA, React Native, JavaScript",
        "cv_url": getattr(profile, "cv_url", "") or "",
        "practices": getattr(profile, "practices", "") or "CI/CD, Clean Architecture, SOLID, Testing TDD",
        "trajectory": getattr(profile, "trajectory", "") or "Desarrollo de software continuo desde 2022, enfocado en la construcción de arquitecturas backend confiables, diseño de APIs RESTful y optimización de flujos de datos e integración con inteligencia artificial.",
    }


@app.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()


@app.get("/tags")
def get_tags(db: Session = Depends(get_db)):
    seen = set()
    tags = []
    for tag in DEFAULT_OPERATION_TAGS:
        key = tag.lower()
        if key not in seen:
            seen.add(key)
            tags.append(tag)
    for (raw_tags,) in db.query(Project.tags).all():
        for tag in parse_tags(raw_tags):
            key = tag.lower()
            if key not in seen:
                seen.add(key)
                tags.append(tag)
    return tags


@app.get("/projects")
def get_projects(db: Session = Depends(get_db)):
    # Solo proyectos activos terminados para clientes (is_idea == False)
    projects = (
        db.query(Project)
        .filter(Project.is_active.is_(True), Project.is_idea.is_(False))
        .all()
    )
    return [serialize_project(p) for p in projects]


@app.get("/ideas")
def get_ideas(db: Session = Depends(get_db)):
    # Solo ideas de desarrollo / proyectos en ejecución activos (is_idea == True)
    ideas = (
        db.query(Project)
        .filter(Project.is_active.is_(True), Project.is_idea.is_(True))
        .all()
    )
    return [serialize_project(p, default_category_name="Innovación") for p in ideas]


@app.post("/projects/{project_id}/vote")
def vote_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    project.votes_count = (project.votes_count or 0) + 1
    db.commit()
    return {"votes": project.votes_count}


@app.post("/projects/{project_id}/comment")
def add_comment(
    project_id: int,
    author: str = Form(...),
    content: str = Form(...),
    db: Session = Depends(get_db),
):
    comment = Comment(project_id=project_id, author=author, content=content)
    db.add(comment)
    db.commit()
    return {"status": "Comentario agregado"}


@app.post("/projects/{project_id}/message")
def send_private_message(
    project_id: int,
    sender_email: str = Form(...),
    message: str = Form(...),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    proj_title = project.title if project else f"Proyecto #{project_id}"

    pm = PrivateMessage(
        project_id=project_id, sender_email=sender_email, message=message
    )
    db.add(pm)
    db.commit()

    profile = db.query(Profile).first()
    target_email = profile.email if profile and profile.email else DEFAULT_ADMIN_EMAIL

    # Notificación inmediata por correo electrónico
    send_notification_email(
        sender_email=sender_email,
        subject_prefix=f"Mensaje sobre proyecto: '{proj_title}'",
        message_body=message,
        target_email=target_email,
    )

    return {
        "status": "Mensaje enviado exitosamente",
        "recipient": target_email,
    }


@app.post("/contact")
def send_general_contact(
    sender_email: str = Form(...),
    message: str = Form(...),
    db: Session = Depends(get_db),
):
    pm = PrivateMessage(project_id=None, sender_email=sender_email, message=message)
    db.add(pm)
    db.commit()

    profile = db.query(Profile).first()
    target_email = profile.email if profile and profile.email else DEFAULT_ADMIN_EMAIL

    send_notification_email(
        sender_email=sender_email,
        subject_prefix="Mensaje de contacto general",
        message_body=message,
        target_email=target_email,
    )

    return {
        "status": "Mensaje de contacto enviado exitosamente",
        "recipient": target_email,
    }


# --- ENDPOINTS PANEL ADMIN (RUTAS PROTEGIDAS) ---
@app.post("/admin/profile")
def update_profile(
    full_name: str = Form(...),
    headline: str = Form(...),
    bio: str = Form(...),
    is_available: str = Form("true"),
    email: str = Form(...),
    phone: str = Form(...),
    linkedin_url: str = Form(...),
    github_url: str = Form(...),
    location: str = Form(""),
    career_start_year: Optional[int] = Form(None),
    experience_years: Optional[int] = Form(None),
    skills: Optional[str] = Form(None),
    cv_url: Optional[str] = Form(None),
    cv_file: Optional[UploadFile] = File(None),
    practices: Optional[str] = Form(None),
    trajectory: Optional[str] = Form(""),
    avatar_url: Optional[str] = Form(None),
    avatar: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).first()
    if not profile:
        profile = Profile()
        db.add(profile)

    profile.full_name = full_name
    profile.headline = headline
    profile.bio = bio
    profile.is_available = parse_bool(is_available)
    profile.email = email
    profile.phone = phone
    profile.linkedin_url = linkedin_url
    profile.github_url = github_url
    profile.location = location

    if career_start_year is not None:
        profile.career_start_year = career_start_year
    if experience_years is not None:
        profile.experience_years = experience_years
    if skills is not None:
        profile.skills = skills
    if practices is not None:
        profile.practices = practices
    if trajectory is not None:
        profile.trajectory = trajectory.strip()

    # Guardado de avatar subido desde el equipo
    if avatar and avatar.filename:
        file_ext = os.path.splitext(avatar.filename)[1].lower() or ".jpg"
        filename = f"avatar_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(avatar.file, buffer)
        profile.avatar_url = f"/uploads/{filename}"
    elif avatar_url is not None and avatar_url.strip():
        profile.avatar_url = avatar_url.strip()

    # Guardado de CV subido desde el equipo
    if cv_file and cv_file.filename:
        file_ext = os.path.splitext(cv_file.filename)[1].lower() or ".pdf"
        filename = f"cv_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(cv_file.file, buffer)
        profile.cv_url = f"/uploads/{filename}"
    elif cv_url is not None and cv_url.strip():
        profile.cv_url = cv_url.strip()

    db.commit()
    db.refresh(profile)
    return profile


@app.get("/profile/cv")
def download_cv(db: Session = Depends(get_db)):
    profile = db.query(Profile).first()
    if profile and profile.cv_url:
        cv_path = profile.cv_url.strip()
        if cv_path.startswith("http://") or cv_path.startswith("https://"):
            return RedirectResponse(url=cv_path)
        clean_path = cv_path.lstrip("/")
        if os.path.exists(clean_path):
            return FileResponse(clean_path, filename="CV_Carlos_Corrales.pdf")

    # Si hay algún PDF subido en uploads/
    uploads_dir = "uploads"
    if os.path.exists(uploads_dir):
        for f in os.listdir(uploads_dir):
            if f.lower().endswith(".pdf"):
                return FileResponse(os.path.join(uploads_dir, f), filename="CV_Carlos_Corrales.pdf")

    # Si no hay archivo subido aún, redirige al perfil de GitHub / LinkedIn
    target_fallback = (profile.linkedin_url if profile and profile.linkedin_url else "https://github.com/CorralesCarlosA")
    return RedirectResponse(url=target_fallback)


@app.get("/profile/csv")
def download_csv_alias(db: Session = Depends(get_db)):
    return download_cv(db=db)



@app.get("/admin/projects")
def admin_get_all_projects(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    projects = db.query(Project).all()
    return [serialize_project(p) for p in projects]


@app.post("/admin/projects")
def create_project(
    title: str = Form(...),
    description: str = Form(...),
    repository_url: str = Form(""),
    category_id: int = Form(...),
    problem_document: str = Form(""),
    image_url: Optional[str] = Form(None),
    image_file: Optional[UploadFile] = File(None),
    is_active: str = Form("true"),
    is_idea: str = Form("false"),
    live_url: Optional[str] = Form(None),
    impact_statement: str = Form(""),
    architecture_image_url: Optional[str] = Form(None),
    architecture_file: Optional[UploadFile] = File(None),
    lessons_learned: str = Form(""),
    tags: str = Form(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=400,
            detail="La categoría seleccionada no existe. Actualiza las categorías e inténtalo de nuevo.",
        )

    final_image_url = image_url.strip() if image_url else ""
    if image_file and image_file.filename:
        file_ext = os.path.splitext(image_file.filename)[1].lower() or ".png"
        filename = f"proj_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(image_file.file, buffer)
        final_image_url = f"/uploads/{filename}"

    final_arch_url = architecture_image_url.strip() if architecture_image_url else ""
    if architecture_file and architecture_file.filename:
        file_ext = os.path.splitext(architecture_file.filename)[1].lower() or ".png"
        filename = f"arch_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(architecture_file.file, buffer)
        final_arch_url = f"/uploads/{filename}"

    project = Project(
        title=title,
        description=description,
        repository_url=repository_url.strip() if repository_url else "",
        image_url=final_image_url,
        category_id=category_id,
        problem_document=problem_document,
        is_active=parse_bool(is_active),
        is_idea=parse_bool(is_idea),
        live_url=live_url.strip() if live_url else "",
        impact_statement=impact_statement,
        architecture_image_url=final_arch_url,
        lessons_learned=lessons_learned,
        tags=serialize_tags(tags),
    )
    db.add(project)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="No se pudo guardar el proyecto porque los datos no son válidos.",
        ) from exc
    db.refresh(project)
    return serialize_project(project)


@app.put("/admin/projects/{project_id}")
def update_project(
    project_id: int,
    title: str = Form(...),
    description: str = Form(...),
    repository_url: str = Form(""),
    category_id: int = Form(...),
    problem_document: str = Form(""),
    image_url: Optional[str] = Form(None),
    image_file: Optional[UploadFile] = File(None),
    is_active: str = Form("true"),
    is_idea: str = Form("false"),
    live_url: Optional[str] = Form(None),
    impact_statement: str = Form(""),
    architecture_image_url: Optional[str] = Form(None),
    architecture_file: Optional[UploadFile] = File(None),
    lessons_learned: str = Form(""),
    tags: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=400,
            detail="La categoría seleccionada no existe. Actualiza las categorías e inténtalo de nuevo.",
        )

    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto o idea no encontrada")

    project.title = title
    project.description = description
    project.repository_url = repository_url.strip() if repository_url else ""
    project.category_id = category_id
    project.problem_document = problem_document
    project.is_active = parse_bool(is_active)
    project.is_idea = parse_bool(is_idea)
    project.impact_statement = impact_statement
    project.lessons_learned = lessons_learned
    project.live_url = live_url.strip() if live_url else ""
    if tags is not None:
        project.tags = serialize_tags(tags)

    if image_file and image_file.filename:
        file_ext = os.path.splitext(image_file.filename)[1].lower() or ".png"
        filename = f"proj_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(image_file.file, buffer)
        project.image_url = f"/uploads/{filename}"
    elif image_url is not None:
        project.image_url = image_url.strip()

    if architecture_file and architecture_file.filename:
        file_ext = os.path.splitext(architecture_file.filename)[1].lower() or ".png"
        filename = f"arch_{int(datetime.utcnow().timestamp())}{file_ext}"
        filepath = os.path.join("uploads", filename)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(architecture_file.file, buffer)
        project.architecture_image_url = f"/uploads/{filename}"
    elif architecture_image_url is not None:
        project.architecture_image_url = architecture_image_url.strip()

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="No se pudo actualizar el proyecto porque los datos no son válidos.",
        ) from exc
    db.refresh(project)
    return serialize_project(project)


@app.put("/admin/projects/{project_id}/status")
def toggle_project_status(
    project_id: int,
    is_active: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    project.is_active = parse_bool(is_active)
    db.commit()
    return {"status": "Estado actualizado", "is_active": project.is_active}


@app.delete("/admin/projects/{project_id}")
def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    db.delete(project)
    db.commit()
    return {"status": "Proyecto eliminado"}


@app.post("/admin/categories")
def create_category(
    name: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = Category(name=name.strip())
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@app.delete("/admin/categories/{category_id}")
def delete_category(
    category_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    db.delete(cat)
    db.commit()
    return {"status": "Categoría eliminada"}


@app.get("/admin/messages")
def get_private_messages(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return db.query(PrivateMessage).order_by(PrivateMessage.id.desc()).all()


@app.post("/admin/projects/{project_id}/media")
def upload_media(
    project_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    file_ext = file.filename.split(".")[-1].lower()
    media_type = "video" if file_ext in ["mp4", "webm", "mov"] else "image"
    filename = f"{project_id}_{datetime.now().timestamp()}_{file.filename}"
    filepath = os.path.join("uploads", filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    media = Media(
        project_id=project_id, file_path=f"/uploads/{filename}", media_type=media_type
    )
    db.add(media)
    db.commit()
    return {"status": "Media subida con éxito", "path": media.file_path}
