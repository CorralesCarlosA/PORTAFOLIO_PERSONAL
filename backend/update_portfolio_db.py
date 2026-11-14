import sqlite3

def update_db():
    conn = sqlite3.connect("portfolio.db")
    c = conn.cursor()

    # 1. Actualizar perfil
    c.execute("""
        UPDATE profile SET
            headline = 'Ingeniería de Sistemas | Desarrollador Backend Python | APIs REST ꞏ Automatización IA',
            bio = 'Desarrollador enfocado en desarrollo backend con Python, diseño y construcción de APIs RESTful, arquitecturas modulares, gestión de bases de datos relacionales y automatización con Inteligencia Artificial.',
            phone = '+57 310 715 5767',
            career_start_year = 2022,
            experience_years = 3,
            skills = 'Python, FastAPI, Django REST Framework, APIs RESTful, PostgreSQL, SQLite, Git, Automatización IA, React Native, JavaScript',
            trajectory = 'Desarrollo de software continuo desde 2022, enfocado en la construcción de arquitecturas backend confiables, diseño de APIs RESTful y optimización de flujos de datos e integración con inteligencia artificial.'
        WHERE id = 1
    """)

    # 2. Eliminar categoría vacía 'Ciencia de Datos'
    c.execute("DELETE FROM categories WHERE name = 'Ciencia de Datos'")

    # 3. Eliminar proyecto de prueba 'Probador de Webs'
    c.execute("DELETE FROM projects WHERE title LIKE '%Probador de Webs%'")

    # 4. Actualizar proyectos con imágenes reales de OpenAPI / Swagger locales y datos limpios
    c.execute("""
        UPDATE projects SET
            image_url = '/uploads/cubicaje_swagger.svg',
            repository_url = 'https://github.com/CorralesCarlosA?tab=repositories',
            votes_count = 0
        WHERE id = 1
    """)

    c.execute("""
        UPDATE projects SET
            image_url = '/uploads/dashboard_analytics_api.svg',
            repository_url = 'https://github.com/CorralesCarlosA?tab=repositories',
            votes_count = 0
        WHERE id = 2
    """)

    c.execute("""
        UPDATE projects SET
            image_url = '/uploads/inventario_mobile_api.svg',
            repository_url = 'https://github.com/CorralesCarlosA?tab=repositories',
            votes_count = 0
        WHERE id = 3
    """)

    # 5. Actualizar Idea en laboratorio: quitar "en milisegundos" y usar cifra medible o descripción técnica real
    c.execute("""
        UPDATE projects SET
            image_url = '/uploads/ai_audit_architecture.svg',
            architecture_image_url = '/uploads/ai_audit_architecture.svg',
            problem_document = 'Problema: Las revisiones manuales de seguridad consumen tiempo valioso y pueden pasar por alto vulnerabilidades complejas. Solución: Un pipeline backend en FastAPI con análisis estático AST y modelos locales que auditan commits y pull requests de manera continua y estructurada.',
            votes_count = 0,
            is_idea = 1,
            is_active = 1
        WHERE id = 4
    """)

    # 6. Actualizar tabla media para reemplazar fotos genéricas de stock de Unsplash
    c.execute("DELETE FROM media WHERE project_id IN (1, 2, 3)")
    c.execute("INSERT INTO media (project_id, file_path, media_type) VALUES (1, '/uploads/cubicaje_swagger.svg', 'image')")
    c.execute("INSERT INTO media (project_id, file_path, media_type) VALUES (2, '/uploads/dashboard_analytics_api.svg', 'image')")
    c.execute("INSERT INTO media (project_id, file_path, media_type) VALUES (3, '/uploads/inventario_mobile_api.svg', 'image')")

    conn.commit()
    print("Base de datos portfolio.db actualizada exitosamente.")
    conn.close()

if __name__ == "__main__":
    update_db()
