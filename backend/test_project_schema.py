import unittest
from sqlalchemy import create_engine
from fastapi import HTTPException
from sqlalchemy.orm import sessionmaker

from main import (
    Base,
    Category,
    Project,
    User,
    create_project,
    get_ideas,
    get_projects,
    get_tags,
    parse_tags,
    serialize_tags,
    update_project,
)


class ProjectSchemaImageUrlTest(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(bind=self.engine)
        TestingSessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=self.engine
        )
        self.db = TestingSessionLocal()
        self.user = User(username="test_admin", hashed_password="hashed")
        self.cat = Category(name="Páginas Web")
        self.db.add_all([self.user, self.cat])
        self.db.commit()
        self.db.refresh(self.cat)

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def test_project_schema_has_image_url_and_tags_columns(self):
        columns = [column.name for column in Project.__table__.columns]
        self.assertIn("image_url", columns)
        self.assertIn("tags", columns)

    def test_parse_and_serialize_tags(self):
        self.assertEqual(
            parse_tags("Web, Análisis de Datos, web,  Robótica , "),
            ["Web", "Análisis de Datos", "Robótica"],
        )
        self.assertEqual(
            parse_tags('["Robótica", "IoT / Hardware", "robótica"]'),
            ["Robótica", "IoT / Hardware"],
        )
        self.assertEqual(
            serialize_tags(" Web ,  Robótica , web "),
            "Web, Robótica",
        )

    def test_create_and_update_tags_for_finished_and_in_progress_projects(self):
        finished = create_project(
            title="Portal Web Logístico",
            description="Sistema terminado",
            repository_url="https://github.com/test/web",
            category_id=self.cat.id,
            problem_document="",
            image_url=None,
            image_file=None,
            is_active="true",
            is_idea="false",
            live_url=None,
            impact_statement="",
            architecture_image_url=None,
            architecture_file=None,
            lessons_learned="",
            tags="Web, Backend / API",
            current_user=self.user,
            db=self.db,
        )
        in_progress = create_project(
            title="Brazo Robótico Autónomo",
            description="Proyecto en ejecución",
            repository_url="https://github.com/test/robot",
            category_id=self.cat.id,
            problem_document="",
            image_url=None,
            image_file=None,
            is_active="true",
            is_idea="true",
            live_url=None,
            impact_statement="",
            architecture_image_url=None,
            architecture_file=None,
            lessons_learned="",
            tags="Robótica, IA & Automatización, Visión Artificial",
            current_user=self.user,
            db=self.db,
        )

        self.assertEqual(finished["tags"], ["Web", "Backend / API"])
        self.assertEqual(
            in_progress["tags"],
            ["Robótica", "IA & Automatización", "Visión Artificial"],
        )

        projects = get_projects(db=self.db)
        ideas = get_ideas(db=self.db)
        self.assertEqual(len(projects), 1)
        self.assertEqual(projects[0]["tags"], ["Web", "Backend / API"])
        self.assertEqual(len(ideas), 1)
        self.assertEqual(
            ideas[0]["tags"],
            ["Robótica", "IA & Automatización", "Visión Artificial"],
        )

        updated = update_project(
            project_id=in_progress["id"],
            title="Brazo Robótico Autónomo v2",
            description="Proyecto en ejecución actualizado",
            repository_url="https://github.com/test/robot",
            category_id=self.cat.id,
            problem_document="",
            image_url=None,
            image_file=None,
            is_active="true",
            is_idea="true",
            live_url=None,
            impact_statement="",
            architecture_image_url=None,
            architecture_file=None,
            lessons_learned="",
            tags="Robótica, Análisis de Datos",
            current_user=self.user,
            db=self.db,
        )
        self.assertEqual(updated["tags"], ["Robótica", "Análisis de Datos"])

        all_tags = get_tags(db=self.db)
        self.assertIn("Web", all_tags)
        self.assertIn("Robótica", all_tags)
        self.assertIn("Análisis de Datos", all_tags)

    def test_create_project_rejects_unknown_category(self):
        with self.assertRaises(HTTPException) as context:
            create_project(
                title="Proyecto inválido",
                description="Categoría inexistente",
                repository_url="",
                category_id=999,
                problem_document="",
                image_url=None,
                image_file=None,
                is_active="true",
                is_idea="false",
                live_url=None,
                impact_statement="",
                architecture_image_url=None,
                architecture_file=None,
                lessons_learned="",
                tags="",
                current_user=self.user,
                db=self.db,
            )

        self.assertEqual(context.exception.status_code, 400)
        self.assertIn("categoría", context.exception.detail.lower())


if __name__ == "__main__":
    unittest.main()
