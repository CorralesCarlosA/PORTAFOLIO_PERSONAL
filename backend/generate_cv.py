import os
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.units import inch

def create_docx(dest_paths):
    doc = Document()

    # Configurar márgenes a 0.65 pulgadas
    for section in doc.sections:
        section.top_margin = Inches(0.65)
        section.bottom_margin = Inches(0.65)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)

    primary_color = RGBColor(15, 23, 42)       # Slate 900
    accent_color = RGBColor(2, 132, 199)       # Sky 600
    text_color = RGBColor(51, 65, 85)          # Slate 700
    gray_color = RGBColor(100, 116, 139)       # Slate 500

    def add_heading_with_bottom_border(text):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        run = p.add_run(text)
        run.bold = True
        run.font.name = 'Calibri'
        run.font.size = Pt(12)
        run.font.color.rgb = accent_color

        # Agregar línea inferior
        pBdr = parse_xml(r'<w:pBdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
                         r'<w:bottom w:val="single" w:sz="6" w:space="2" w:color="0284C7"/>'
                         r'</w:pBdr>')
        p._p.get_or_add_pPr().append(pBdr)

    # Encabezado
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(0)
    title_p.paragraph_format.space_after = Pt(2)
    run_name = title_p.add_run("CARLOS ANDRÉS CORRALES DÍAZ")
    run_name.bold = True
    run_name.font.name = 'Calibri'
    run_name.font.size = Pt(20)
    run_name.font.color.rgb = primary_color

    sub_p = doc.add_paragraph()
    sub_p.paragraph_format.space_after = Pt(4)
    run_sub = sub_p.add_run("Desarrollador Backend Python · APIs REST · Datos")
    run_sub.bold = True
    run_sub.font.name = 'Calibri'
    run_sub.font.size = Pt(12)
    run_sub.font.color.rgb = accent_color

    contact_p = doc.add_paragraph()
    contact_p.paragraph_format.space_after = Pt(2)
    run_loc = contact_p.add_run("Quibdó, Chocó, Colombia · Disponible para trabajo remoto\n")
    run_loc.font.name = 'Calibri'
    run_loc.font.size = Pt(9.5)
    run_loc.font.color.rgb = gray_color

    run_links = contact_p.add_run(
        "carlos1999corrales@gmail.com · +57 310 715 5767 · github.com/CorralesCarlosA · Portafolio: portafoliopersonal-six.vercel.app"
    )
    run_links.font.name = 'Calibri'
    run_links.font.size = Pt(9.5)
    run_links.font.color.rgb = text_color

    # Perfil
    add_heading_with_bottom_border("PERFIL")
    p_bio = doc.add_paragraph()
    p_bio.paragraph_format.space_after = Pt(6)
    r_bio = p_bio.add_run(
        "Ingeniero de Sistemas en formación (plan de estudios culminado, 160 créditos; titulación pendiente) "
        "y técnico en sistemas. Diseño APIs REST con Django REST Framework y JWT, automatizo procesos de datos "
        "con Pandas y OpenPyXL, e integro las APIs de Claude y OpenAI. Busco posición de desarrollador backend "
        "junior en modalidad remota."
    )
    r_bio.font.name = 'Calibri'
    r_bio.font.size = Pt(10)
    r_bio.font.color.rgb = text_color

    # Proyectos
    add_heading_with_bottom_border("PROYECTOS")
    p_intro = doc.add_paragraph()
    p_intro.paragraph_format.space_after = Pt(4)
    r_intro = p_intro.add_run("Proyectos propios desarrollados desde enero de 2022.")
    r_intro.font.name = 'Calibri'
    r_intro.font.size = Pt(9.5)
    r_intro.font.italic = True
    r_intro.font.color.rgb = gray_color

    projs = [
        (
            "API REST de gestión de tareas",
            "Python, Django REST Framework, PostgreSQL, JWT, Swagger/OpenAPI",
            "CRUD completo con autenticación JWT (access y refresh) y autorización por roles. Documentación automática con Swagger UI. Pruebas con Postman. Ejecución local.",
            "[Enlace al repositorio]"
        ),
        (
            "Pipeline ETL para reportes en Excel",
            "Python, Pandas, OpenPyXL, PostgreSQL",
            "Ingesta, limpieza y transformación automática de reportes masivos en Excel, con carga de métricas en PostgreSQL.",
            "[Dato medible: volumen de filas o tiempo que reemplaza] · [Enlace]"
        ),
        (
            "Chatbot de atención ciudadana",
            "Python, Django, API de Claude (Anthropic) y OpenAI",
            "Interfaz web con historial de conversación y contexto en solicitudes stateless. Pruebas unitarias con unittest y pytest.",
            "[Enlace]"
        ),
        (
            "Análisis de datos de Google Play Store",
            "Python, Pandas",
            "Análisis exploratorio de datos (EDA) y limpieza de catálogos en Google Play Store.",
            "[Hallazgo principal con cifra] · [Enlace]"
        ),
        (
            "SIRAI: Sistema de Información y Riesgo Agrícola por Inundación del Atrato",
            "Python, Machine Learning, IoT (LoRa), datos IDEAM y Copernicus ERA5",
            "Monitoreo hidrológico y alerta temprana de inundaciones para comunidades agrícolas del río Atrato (Chocó). Combina sensores de bajo costo, datos abiertos y un modelo de propagación por subcuenca para generar recomendaciones de siembra.\nEstado: en desarrollo. Formulación de proyecto completa; en gestión con CODECHOCÓ.",
            "[Enlace]"
        )
    ]

    for title, stack, desc, links in projs:
        p_p = doc.add_paragraph()
        p_p.paragraph_format.space_before = Pt(4)
        p_p.paragraph_format.space_after = Pt(1)
        r_title = p_p.add_run(title)
        r_title.bold = True
        r_title.font.name = 'Calibri'
        r_title.font.size = Pt(10.5)
        r_title.font.color.rgb = primary_color

        r_sep = p_p.add_run(" · ")
        r_sep.font.name = 'Calibri'
        r_sep.font.size = Pt(10)
        r_sep.font.color.rgb = gray_color

        r_stack = p_p.add_run(stack)
        r_stack.font.name = 'Calibri'
        r_stack.font.size = Pt(9.5)
        r_stack.font.color.rgb = accent_color

        p_desc = doc.add_paragraph()
        p_desc.paragraph_format.space_after = Pt(2)
        r_desc = p_desc.add_run(desc)
        r_desc.font.name = 'Calibri'
        r_desc.font.size = Pt(9.5)
        r_desc.font.color.rgb = text_color

        p_link = doc.add_paragraph()
        p_link.paragraph_format.space_after = Pt(6)
        r_link = p_link.add_run(links)
        r_link.font.name = 'Calibri'
        r_link.font.size = Pt(9)
        r_link.font.color.rgb = accent_color

    # Habilidades Técnicas
    add_heading_with_bottom_border("HABILIDADES TÉCNICAS")
    skills = [
        ("Lenguajes", "Python, SQL, JavaScript, HTML5, CSS3"),
        ("Backend", "Django, Django REST Framework, FastAPI, JWT, Swagger/OpenAPI"),
        ("Datos", "PostgreSQL, SQLite, SQLAlchemy, Pandas, OpenPyXL"),
        ("Herramientas", "Git, GitHub, Postman, VS Code, APIs de OpenAI y Claude")
    ]
    for cat, items in skills:
        p_s = doc.add_paragraph(style='List Bullet')
        p_s.paragraph_format.space_after = Pt(2)
        r_scat = p_s.add_run(f"{cat}: ")
        r_scat.bold = True
        r_scat.font.name = 'Calibri'
        r_scat.font.size = Pt(9.5)
        r_scat.font.color.rgb = primary_color

        r_sitems = p_s.add_run(items)
        r_sitems.font.name = 'Calibri'
        r_sitems.font.size = Pt(9.5)
        r_sitems.font.color.rgb = text_color

    # Educación
    add_heading_with_bottom_border("EDUCACIÓN")
    edu = [
        "Ingeniería de Sistemas, Fundación Universitaria Claretiana (Uniclaretiana). Plan de estudios culminado (160 créditos). Titulación según cronograma académico 2026.",
        "Técnico en Sistemas, Servicio Nacional de Aprendizaje (SENA), 2018–2019."
    ]
    for item in edu:
        p_e = doc.add_paragraph(style='List Bullet')
        p_e.paragraph_format.space_after = Pt(2)
        r_e = p_e.add_run(item)
        r_e.font.name = 'Calibri'
        r_e.font.size = Pt(9.5)
        r_e.font.color.rgb = text_color

    # Certificaciones
    add_heading_with_bottom_border("CERTIFICACIONES")
    certs = [
        "Bootcamp en Inteligencia Artificial, nivel básico (159 h). MinTIC e IU Training, 2025.",
        "Iniciación a la Inteligencia Artificial (96 h). SENA.",
        "Fundamentos de HTML (50 h). SENA."
    ]
    for item in certs:
        p_c = doc.add_paragraph(style='List Bullet')
        p_c.paragraph_format.space_after = Pt(2)
        r_c = p_c.add_run(item)
        r_c.font.name = 'Calibri'
        r_c.font.size = Pt(9.5)
        r_c.font.color.rgb = text_color

    # Idiomas
    add_heading_with_bottom_border("IDIOMAS")
    langs = [
        ("Español", "nativo"),
        ("Inglés", "básico, lectura técnica")
    ]
    for lang, level in langs:
        p_l = doc.add_paragraph(style='List Bullet')
        p_l.paragraph_format.space_after = Pt(2)
        r_l = p_l.add_run(f"{lang}: ")
        r_l.bold = True
        r_l.font.name = 'Calibri'
        r_l.font.size = Pt(9.5)
        r_l.font.color.rgb = primary_color

        r_lvl = p_l.add_run(level)
        r_lvl.font.name = 'Calibri'
        r_lvl.font.size = Pt(9.5)
        r_lvl.font.color.rgb = text_color

    for path in dest_paths:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        doc.save(path)
        print(f"DOCX guardado en: {path}")

def create_pdf(dest_paths):
    for path in dest_paths:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        doc = SimpleDocTemplate(
            path,
            pagesize=letter,
            leftMargin=0.6*inch,
            rightMargin=0.6*inch,
            topMargin=0.55*inch,
            bottomMargin=0.55*inch
        )

        styles = getSampleStyleSheet()

        c_primary = colors.HexColor("#0f172a")
        c_accent = colors.HexColor("#0284c7")
        c_text = colors.HexColor("#334155")
        c_gray = colors.HexColor("#64748b")

        s_name = ParagraphStyle('Name', fontName='Helvetica-Bold', fontSize=18, leading=22, textColor=c_primary)
        s_title = ParagraphStyle('Title', fontName='Helvetica-Bold', fontSize=11, leading=15, textColor=c_accent, spaceAfter=2)
        s_contact = ParagraphStyle('Contact', fontName='Helvetica', fontSize=8.8, leading=12, textColor=c_gray, spaceAfter=8)
        s_section = ParagraphStyle('Section', fontName='Helvetica-Bold', fontSize=11, leading=14, textColor=c_accent, spaceBefore=8, spaceAfter=3)
        s_body = ParagraphStyle('Body', fontName='Helvetica', fontSize=9, leading=12.5, textColor=c_text, spaceAfter=4)
        s_p_title = ParagraphStyle('ProjTitle', fontName='Helvetica-Bold', fontSize=9.5, leading=13, textColor=c_primary)
        s_p_stack = ParagraphStyle('ProjStack', fontName='Helvetica', fontSize=8.5, leading=12, textColor=c_accent)
        s_bullet = ParagraphStyle('Bullet', fontName='Helvetica', fontSize=9, leading=12.5, textColor=c_text, leftIndent=12, firstLineIndent=-8, spaceAfter=2)

        story = []

        # Encabezado
        story.append(Paragraph("CARLOS ANDRÉS CORRALES DÍAZ", s_name))
        story.append(Paragraph("Desarrollador Backend Python · APIs REST · Datos", s_title))
        story.append(Paragraph(
            "Quibdó, Chocó, Colombia · Disponible para trabajo remoto<br/>"
            "carlos1999corrales@gmail.com · +57 310 715 5767 · github.com/CorralesCarlosA · Portafolio: portafoliopersonal-six.vercel.app",
            s_contact
        ))

        # Perfil
        story.append(Paragraph("PERFIL", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        story.append(Paragraph(
            "Ingeniero de Sistemas en formación (plan de estudios culminado, 160 créditos; titulación pendiente) "
            "y técnico en sistemas. Diseño APIs REST con Django REST Framework y JWT, automatizo procesos de datos "
            "con Pandas y OpenPyXL, e integro las APIs de Claude y OpenAI. Busco posición de desarrollador backend "
            "junior en modalidad remota.",
            s_body
        ))

        # Proyectos
        story.append(Paragraph("PROYECTOS", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        story.append(Paragraph("<i>Proyectos propios desarrollados desde enero de 2022.</i>", ParagraphStyle('Italic', fontName='Helvetica-Oblique', fontSize=8.5, textColor=c_gray, spaceAfter=4)))

        projs = [
            (
                "API REST de gestión de tareas",
                "Python, Django REST Framework, PostgreSQL, JWT, Swagger/OpenAPI",
                "CRUD completo con autenticación JWT (access y refresh) y autorización por roles. Documentación automática con Swagger UI. Pruebas con Postman. Ejecución local.",
                "[Enlace al repositorio]"
            ),
            (
                "Pipeline ETL para reportes en Excel",
                "Python, Pandas, OpenPyXL, PostgreSQL",
                "Ingesta, limpieza y transformación automática de reportes masivos en Excel, con carga de métricas en PostgreSQL.",
                "[Dato medible: volumen de filas o tiempo que reemplaza] · [Enlace]"
            ),
            (
                "Chatbot de atención ciudadana",
                "Python, Django, API de Claude (Anthropic) y OpenAI",
                "Interfaz web con historial de conversación y contexto en solicitudes stateless. Pruebas unitarias con unittest y pytest.",
                "[Enlace]"
            ),
            (
                "Análisis de datos de Google Play Store",
                "Python, Pandas",
                "Análisis exploratorio y limpieza de datos sobre el catálogo de Google Play Store.",
                "[Hallazgo principal con cifra] · [Enlace]"
            ),
            (
                "SIRAI: Sistema de Información y Riesgo Agrícola por Inundación del Atrato",
                "Python, Machine Learning, IoT (LoRa), datos IDEAM y Copernicus ERA5",
                "Monitoreo hidrológico y alerta temprana de inundaciones para comunidades agrícolas del río Atrato (Chocó). Combina sensores de bajo costo, datos abiertos y un modelo de propagación por subcuenca para generar recomendaciones de siembra.<br/>Estado: en desarrollo. Formulación de proyecto completa; en gestión con CODECHOCÓ.",
                "[Enlace]"
            )
        ]

        for title, stack, desc, links in projs:
            story.append(Paragraph(f"<b>{title}</b> · <font color='#0284c7'><b>{stack}</b></font>", s_p_title))
            story.append(Paragraph(desc, s_body))
            story.append(Paragraph(f"<font color='#0284c7'>{links}</font>", ParagraphStyle('PLink', fontName='Helvetica', fontSize=8.5, textColor=c_accent, spaceAfter=5)))

        # Habilidades
        story.append(Paragraph("HABILIDADES TÉCNICAS", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        skills = [
            ("Lenguajes", "Python, SQL, JavaScript, HTML5, CSS3"),
            ("Backend", "Django, Django REST Framework, FastAPI, JWT, Swagger/OpenAPI"),
            ("Datos", "PostgreSQL, SQLite, SQLAlchemy, Pandas, OpenPyXL"),
            ("Herramientas", "Git, GitHub, Postman, VS Code, APIs de OpenAI y Claude")
        ]
        for cat, items in skills:
            story.append(Paragraph(f"• <b>{cat}:</b> {items}", s_bullet))

        # Educación
        story.append(Paragraph("EDUCACIÓN", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        story.append(Paragraph("• <b>Ingeniería de Sistemas</b>, Fundación Universitaria Claretiana (Uniclaretiana). Plan de estudios culminado (160 créditos). Titulación según cronograma académico 2026.", s_bullet))
        story.append(Paragraph("• <b>Técnico en Sistemas</b>, Servicio Nacional de Aprendizaje (SENA), 2018–2019.", s_bullet))

        # Certificaciones
        story.append(Paragraph("CERTIFICACIONES", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        story.append(Paragraph("• Bootcamp en Inteligencia Artificial, nivel básico (159 h). MinTIC e IU Training, 2025.", s_bullet))
        story.append(Paragraph("• Iniciación a la Inteligencia Artificial (96 h). SENA.", s_bullet))
        story.append(Paragraph("• Fundamentos de HTML (50 h). SENA.", s_bullet))

        # Idiomas
        story.append(Paragraph("IDIOMAS", s_section))
        story.append(HRFlowable(width="100%", thickness=0.8, color=c_accent, spaceBefore=1, spaceAfter=4))
        story.append(Paragraph("• <b>Español:</b> nativo", s_bullet))
        story.append(Paragraph("• <b>Inglés:</b> básico, lectura técnica", s_bullet))

        doc.build(story)
        print(f"PDF guardado en: {path}")

if __name__ == '__main__':
    artifact_dir = r"C:\Users\carlo\.gemini\antigravity\brain\db483c29-60a6-45cb-a114-28866a7c7eb0"
    backend_dir = r"d:\DESARROLLO INGENIERO DE SOFTWARE\SOFTWARE\PORTAFOLIO_PERSONAL\backend\uploads"

    docx_paths = [
        os.path.join(backend_dir, "CV_Carlos_Corrales.docx"),
        os.path.join(artifact_dir, "CV_Carlos_Corrales.docx")
    ]
    pdf_paths = [
        os.path.join(backend_dir, "CV_Carlos_Corrales.pdf"),
        os.path.join(artifact_dir, "CV_Carlos_Corrales.pdf")
    ]

    create_docx(docx_paths)
    create_pdf(pdf_paths)
    print("CVs generados exitosamente en ambos formatos.")
