import os

SVG_SIRAI = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgSirai" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#041f2e"/>
      <stop offset="100%" stop-color="#0b1120"/>
    </linearGradient>
    <linearGradient id="cardSirai" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0f2b3e"/>
      <stop offset="100%" stop-color="#071822"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgSirai)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#0ea5e9" stroke-width="1" stroke-opacity="0.3"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#031520"/>
  <rect x="0" y="32" width="800" height="12" fill="#031520"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#0c4a6e" stroke-width="1"/>

  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <text x="84" y="26" fill="#7dd3fc" font-family="monospace, sans-serif" font-size="12" font-weight="bold">SIRAI — Sistema de Información y Riesgo Agrícola por Inundación [Río Atrato, Chocó]</text>
  <rect x="660" y="12" width="120" height="20" rx="4" fill="#075985"/>
  <text x="670" y="26" fill="#e0f2fe" font-family="monospace, sans-serif" font-size="10" font-weight="bold">IoT + ML Model 🛰️</text>

  <!-- Panel Principal -->
  <rect x="24" y="60" width="752" height="300" rx="8" fill="url(#cardSirai)" stroke="#0284c7" stroke-width="1.5"/>
  <rect x="24" y="60" width="752" height="42" rx="8" fill="#0369a1" fill-opacity="0.35"/>
  <line x1="24" y1="102" x2="776" y2="102" stroke="#0284c7" stroke-width="1"/>

  <rect x="38" y="70" width="58" height="22" rx="4" fill="#0284c7"/>
  <text x="50" y="85" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">GET</text>
  <text x="108" y="86" fill="#f8fafc" font-family="monospace, sans-serif" font-size="14" font-weight="bold">/api/v1/sirai/subcuenca/atrato/alerta-inundacion</text>
  <rect x="684" y="71" width="78" height="20" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
  <text x="696" y="85" fill="#34d399" font-family="monospace, sans-serif" font-size="11" font-weight="bold">200 OK</text>

  <text x="42" y="126" fill="#bae6fd" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold">MONITOREO HIDROLÓGICO Y PREDICCIÓN DE SIEMBRA (ERA5 + Sensores LoRa):</text>
  <rect x="42" y="136" width="716" height="208" rx="6" fill="#03111b" stroke="#075985" stroke-width="1"/>

  <text x="58" y="162" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">{</text>
  <text x="78" y="184" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"cuenca"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"Río Atrato - Zona Media (Chocó)"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="206" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"nivel_rio_actual_m"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">6.42</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="228" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"umbral_critico_desborde_m"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">7.10</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="250" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"probabilidad_inundacion_48h"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f87171">"Baja (18%)"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="272" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"fuentes_datos"<tspan fill="#e2e8f0">: [</tspan><tspan fill="#34d399">"IDEAM Estaciones"</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#34d399">"Copernicus ERA5"</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#34d399">"Nodos LoRaWAN"</tspan><tspan fill="#e2e8f0">],</tspan></text>
  <text x="78" y="294" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"recomendacion_siembra"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"Favorable para preparación de terreno en suelos aluviales"</tspan></text>
  <text x="58" y="316" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">}</text>

  <rect x="24" y="372" width="752" height="42" rx="8" fill="#082f49" stroke="#0ea5e9" stroke-width="1"/>
  <rect x="38" y="382" width="65" height="22" rx="4" fill="#0284c7"/>
  <text x="44" y="397" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold">ESTADO</text>
  <text x="115" y="397" fill="#f8fafc" font-family="monospace, sans-serif" font-size="12" font-weight="bold">Formulación de proyecto completa · En gestión con CODECHOCÓ</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#031520" stroke="#0c4a6e" stroke-width="1"/>
  <text x="42" y="450" fill="#7dd3fc" font-family="monospace, sans-serif" font-size="11">Tecnologías: Python · Machine Learning · IoT (LoRa) · Copernicus ERA5 · Datos Abiertos IDEAM</text>
</svg>"""

SVG_TASK_API = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgTask" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgTask)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#334155" stroke-width="1"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <rect x="0" y="32" width="800" height="12" fill="#0f172a"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#1e293b" stroke-width="1.5"/>

  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <text x="84" y="26" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">Swagger UI — Django REST Framework [Task Management REST API]</text>
  <rect x="660" y="12" width="120" height="20" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="0.8"/>
  <text x="670" y="26" fill="#10b981" font-family="monospace, sans-serif" font-size="10" font-weight="bold">JWT Auth 🔒</text>

  <!-- Endpoint 1 -->
  <rect x="24" y="60" width="752" height="180" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.5"/>
  <rect x="24" y="60" width="752" height="40" rx="8" fill="#064e3b" fill-opacity="0.4"/>
  <rect x="38" y="69" width="54" height="22" rx="4" fill="#10b981"/>
  <text x="48" y="84" fill="#022c22" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">POST</text>
  <text x="104" y="85" fill="#f8fafc" font-family="monospace, sans-serif" font-size="13" font-weight="bold">/api/v1/auth/jwt/create/</text>
  <text x="360" y="84" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">Emisión de tokens Access y Refresh validados</text>

  <rect x="42" y="112" width="716" height="114" rx="6" fill="#090d16" stroke="#334155" stroke-width="1"/>
  <text x="58" y="136" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"access"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."</tspan></text>
  <text x="58" y="158" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"refresh"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."</tspan></text>
  <text x="58" y="180" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"role"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">"developer_admin"</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#38bdf8">"is_active"</tspan><tspan fill="#e2e8f0">: </tspan><tspan fill="#a78bfa">true</tspan></text>
  <text x="58" y="202" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">Pruebas automatizadas con Postman · Cobertura de códigos de estado HTTP 200, 201, 401, 403</text>

  <!-- Endpoint 2 -->
  <rect x="24" y="254" width="752" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
  <rect x="24" y="254" width="752" height="40" rx="8" fill="#0369a1" fill-opacity="0.3"/>
  <rect x="38" y="263" width="50" height="22" rx="4" fill="#0284c7"/>
  <text x="49" y="278" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">GET</text>
  <text x="100" y="279" fill="#f8fafc" font-family="monospace, sans-serif" font-size="13" font-weight="bold">/api/v1/tasks/</text>
  <text x="240" y="278" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">CRUD completo de tareas con filtrado por estado, prioridad y asignación</text>
  <text x="42" y="325" fill="#cbd5e1" font-family="monospace, sans-serif" font-size="12">PostgreSQL ORM · Paginación y permisos de usuario por Roles</text>

  <!-- Footer bar -->
  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack: Python · Django REST Framework · PostgreSQL · JWT · Swagger/OpenAPI · Postman</text>
</svg>"""

SVG_ETL = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgEtl" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1320"/>
      <stop offset="100%" stop-color="#0e1726"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgEtl)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#10b981" stroke-width="1" stroke-opacity="0.3"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>
  <text x="84" y="26" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">Pipeline ETL — Ingesta, Limpieza y Carga Automatizada [Pandas &amp; OpenPyXL]</text>

  <!-- Diagrama de Flujo ETL -->
  <!-- Box 1: Excel -->
  <rect x="30" y="70" width="155" height="130" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1.2"/>
  <text x="45" y="98" fill="#10b981" font-family="monospace, sans-serif" font-size="12" font-weight="bold">01. INGESTA</text>
  <text x="45" y="122" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Archivos Excel</text>
  <text x="45" y="145" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">OpenPyXL parser para hojas masivas y formatos heterogéneos</text>

  <line x1="185" y1="135" x2="225" y2="135" stroke="#10b981" stroke-width="2"/>
  <polygon points="225,135 217,130 217,140" fill="#10b981"/>

  <!-- Box 2: Transformacion -->
  <rect x="225" y="70" width="165" height="130" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
  <text x="240" y="98" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12" font-weight="bold">02. TRANSFORMACIÓN</text>
  <text x="240" y="122" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Pandas DataFrames</text>
  <text x="240" y="145" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Limpieza de nulos, casteo de tipos y deduplicación de registros</text>

  <line x1="390" y1="135" x2="430" y2="135" stroke="#38bdf8" stroke-width="2"/>
  <polygon points="430,135 422,130 422,140" fill="#38bdf8"/>

  <!-- Box 3: Carga BD -->
  <rect x="430" y="70" width="165" height="130" rx="8" fill="#1e293b" stroke="#a78bfa" stroke-width="1.2"/>
  <text x="445" y="98" fill="#a78bfa" font-family="monospace, sans-serif" font-size="12" font-weight="bold">03. CARGA SQL</text>
  <text x="445" y="122" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">PostgreSQL Carga</text>
  <text x="445" y="145" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Inserción transaccional por lotes con SQLAlchemy / Psycopg2</text>

  <line x1="595" y1="135" x2="635" y2="135" stroke="#a78bfa" stroke-width="2"/>
  <polygon points="635,135 627,130 627,140" fill="#a78bfa"/>

  <!-- Box 4: Metricas -->
  <rect x="635" y="70" width="135" height="130" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="1.2"/>
  <text x="648" y="98" fill="#f59e0b" font-family="monospace, sans-serif" font-size="12" font-weight="bold">04. MÉTRICAS</text>
  <text x="648" y="122" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Agregación</text>
  <text x="648" y="145" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">KPIs y reportes normalizados</text>

  <!-- Consola de Ejecucion -->
  <rect x="30" y="220" width="740" height="190" rx="8" fill="#090d16" stroke="#334155" stroke-width="1"/>
  <text x="50" y="248" fill="#10b981" font-family="monospace, sans-serif" font-size="12">$ python -m etl_pipeline.runner --input ./data/reportes_raw --target postgresql</text>
  <text x="50" y="274" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">[INFO] Archivos Excel leídos con OpenPyXL: Validación de esquemas OK</text>
  <text x="50" y="300" fill="#f59e0b" font-family="monospace, sans-serif" font-size="12">[TRANSFORM] Pandas DataFrame: Normalización de columnas y cálculo de agregados</text>
  <text x="50" y="326" fill="#34d399" font-family="monospace, sans-serif" font-size="12">[LOAD] Carga relacional ejecutada en PostgreSQL. Integridad referencial verificada.</text>
  <text x="50" y="352" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">Pipeline automatizado listo para ejecución programada</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack: Python · Pandas · OpenPyXL · PostgreSQL · SQLAlchemy</text>
</svg>"""

SVG_CHATBOT = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgChat" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0f19"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgChat)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#6366f1" stroke-width="1" stroke-opacity="0.3"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>
  <text x="84" y="26" fill="#c7d2fe" font-family="monospace, sans-serif" font-size="12">Chatbot de Atención Ciudadana — Django + Claude &amp; OpenAI APIs</text>

  <!-- Visualizador de Chat -->
  <rect x="24" y="60" width="752" height="350" rx="8" fill="#111827" stroke="#4f46e5" stroke-width="1.2"/>

  <!-- Mensaje Usuario -->
  <rect x="42" y="80" width="500" height="56" rx="8" fill="#1e293b" stroke="#334155" stroke-width="1"/>
  <text x="58" y="102" fill="#38bdf8" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold">Ciudadano:</text>
  <text x="58" y="122" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="12">¿Dónde puedo radicar una solicitud de subsidio agrícola y cuáles son los requisitos?</text>

  <!-- Mensaje Bot (Claude / OpenAI) -->
  <rect x="234" y="150" width="520" height="96" rx="8" fill="#1e1b4b" stroke="#6366f1" stroke-width="1.2"/>
  <text x="250" y="172" fill="#a78bfa" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold">Asistente Ciudadano (Claude API + Contexto Django):</text>
  <text x="250" y="192" fill="#e0e7ff" font-family="-apple-system, sans-serif" font-size="12">Puedes radicarla en la ventanilla única virtual municipal o en la Secretaría de Agricultura.</text>
  <text x="250" y="210" fill="#e0e7ff" font-family="-apple-system, sans-serif" font-size="12">Requisitos: Cédula de ciudadanía, certificado de posesión o tenencia del predio y RUV.</text>
  <text x="250" y="230" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="10">Historial persistido en base de datos · Contexto gestionado en solicitudes stateless</text>

  <!-- Panel Técnico Inferior -->
  <rect x="42" y="260" width="714" height="130" rx="6" fill="#090d16" stroke="#3730a3" stroke-width="1"/>
  <text x="58" y="286" fill="#a5b4fc" font-family="monospace, sans-serif" font-size="12">[BACKEND ARCHITECTURE] Django REST + Anthropic Claude &amp; OpenAI API Gateway</text>
  <text x="58" y="310" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">• Manejo de prompts estructurados y control de temperatura</text>
  <text x="58" y="332" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">• Pruebas unitarias automatizadas con unittest y pytest</text>
  <text x="58" y="354" fill="#34d399" font-family="monospace, sans-serif" font-size="11">• Validación de respuestas y tolerancia a fallos en llamadas a APIs de LLMs</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack: Python · Django · API de Claude (Anthropic) · API de OpenAI · pytest</text>
</svg>"""

SVG_PLAYSTORE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgPlay" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgPlay)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#10b981" stroke-width="1" stroke-opacity="0.3"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>
  <text x="84" y="26" fill="#a7f3d0" font-family="monospace, sans-serif" font-size="12">Análisis de Datos — Google Play Store Analytics [Python &amp; Pandas EDA]</text>

  <!-- Panel de Métricas -->
  <rect x="24" y="60" width="752" height="350" rx="8" fill="#0f172a" stroke="#059669" stroke-width="1.2"/>

  <!-- Barras de Estadísticas -->
  <rect x="42" y="80" width="220" height="110" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1"/>
  <text x="58" y="106" fill="#34d399" font-family="monospace, sans-serif" font-size="11" font-weight="bold">DATASET PROCESADO</text>
  <text x="58" y="136" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="18" font-weight="900">Catálogo Play Store</text>
  <text x="58" y="160" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Limpieza con Pandas &amp; NumPy</text>

  <rect x="280" y="80" width="220" height="110" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/>
  <text x="296" y="106" fill="#38bdf8" font-family="monospace, sans-serif" font-size="11" font-weight="bold">ANÁLISIS DE OUTLIERS</text>
  <text x="296" y="136" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="18" font-weight="900">Ratings &amp; Descargas</text>
  <text x="296" y="160" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Tratamiento de valores atípicos</text>

  <rect x="520" y="80" width="236" height="110" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="1"/>
  <text x="536" y="106" fill="#fbbf24" font-family="monospace, sans-serif" font-size="11" font-weight="bold">DISTRIBUCIÓN</text>
  <text x="536" y="136" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="18" font-weight="900">Categorías &amp; Precios</text>
  <text x="536" y="160" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Correlación descargas vs precio</text>

  <!-- Consola de Resultados -->
  <rect x="42" y="210" width="714" height="180" rx="6" fill="#090d16" stroke="#047857" stroke-width="1"/>
  <text x="58" y="238" fill="#10b981" font-family="monospace, sans-serif" font-size="12"># Pipeline de Exploración y Limpieza de Datos (EDA)</text>
  <text x="58" y="264" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">df['Installs'] = df['Installs'].str.replace('+', '').str.replace(',', '').astype(int)</text>
  <text x="58" y="290" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">df['Price'] = df['Price'].str.replace('$', '').astype(float)</text>
  <text x="58" y="316" fill="#f59e0b" font-family="monospace, sans-serif" font-size="12">[RESULTADO] Categorías líderes en descargas identificadas · Detección de patrones de monetización</text>
  <text x="58" y="342" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">Limpieza reproducible documentada en Jupyter Notebook / Python scripts</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack: Python · Pandas · NumPy · Análisis Exploratorio de Datos (EDA)</text>
</svg>"""

dest_dirs = [
    r"d:\DESARROLLO INGENIERO DE SOFTWARE\SOFTWARE\PORTAFOLIO_PERSONAL\backend\uploads",
    r"d:\DESARROLLO INGENIERO DE SOFTWARE\SOFTWARE\PORTAFOLIO_PERSONAL\frontend\mi-app\assets\projects"
]

svg_map = {
    "sirai_hydrology.svg": SVG_SIRAI,
    "task_api_swagger.svg": SVG_TASK_API,
    "etl_pipeline.svg": SVG_ETL,
    "chatbot_architecture.svg": SVG_CHATBOT,
    "playstore_eda.svg": SVG_PLAYSTORE
}

for d in dest_dirs:
    os.makedirs(d, exist_ok=True)
    for filename, content in svg_map.items():
        with open(os.path.join(d, filename), "w", encoding="utf-8") as f:
            f.write(content)

print("SVG de los 5 proyectos reales creados con éxito en backend/uploads y frontend/mi-app/assets/projects.")
