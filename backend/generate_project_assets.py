import os

SVG_CUBICAJE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="cardGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="800" height="480" rx="16" fill="url(#bgGrad1)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#334155" stroke-width="1"/>

  <!-- Window Header -->
  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <rect x="0" y="32" width="800" height="12" fill="#0f172a"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Window dots -->
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <!-- Title in header -->
  <text x="84" y="26" fill="#94a3b8" font-family="monospace, -apple-system, sans-serif" font-size="12">Swagger UI — FastAPI Interactive Docs [Cubicaje &amp; Logística API]</text>
  <rect x="670" y="12" width="110" height="20" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="0.8"/>
  <text x="682" y="26" fill="#38bdf8" font-family="monospace, sans-serif" font-size="10" font-weight="bold">OAS 3.1.0 🔒</text>

  <!-- Content Container -->
  <!-- Endpoint 1 (Expanded) -->
  <rect x="24" y="60" width="752" height="300" rx="8" fill="url(#cardGrad1)" stroke="#10b981" stroke-width="1.5"/>
  <rect x="24" y="60" width="752" height="42" rx="8" fill="#064e3b" fill-opacity="0.5"/>
  <line x1="24" y1="102" x2="776" y2="102" stroke="#10b981" stroke-width="1"/>

  <!-- Method Badge -->
  <rect x="38" y="70" width="58" height="22" rx="4" fill="#10b981"/>
  <text x="49" y="85" fill="#022c22" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">POST</text>

  <!-- Endpoint URL -->
  <text x="108" y="86" fill="#f8fafc" font-family="monospace, sans-serif" font-size="14" font-weight="bold">/api/v1/cubicaje/calcular</text>
  <text x="360" y="85" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">Optimización de volumen y distribución de peso por eje</text>

  <!-- Status Badge -->
  <rect x="684" y="71" width="78" height="20" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
  <text x="696" y="85" fill="#34d399" font-family="monospace, sans-serif" font-size="11" font-weight="bold">200 OK</text>

  <!-- Response body title -->
  <text x="42" y="126" fill="#cbd5e1" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold" letter-spacing="0.5">RESPUESTA DEL SERVIDOR (JSON Schema Validado · Latencia: 14.2ms):</text>

  <!-- JSON Code Window -->
  <rect x="42" y="136" width="716" height="208" rx="6" fill="#090d16" stroke="#334155" stroke-width="1"/>

  <text x="58" y="162" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">{</text>
  <text x="78" y="184" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"status"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"success"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="206" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"volumen_total_m3"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">52.80</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="228" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"eficiencia_ocupacion_pct"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">94.5</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="250" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"distribucion_ejes"<tspan fill="#e2e8f0">: {</tspan></text>
  <text x="98" y="272" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"eje_delantero_kg"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">4320</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#38bdf8">"eje_trasero_kg"</tspan><tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">7950</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#38bdf8">"dentro_limite_legal"</tspan><tspan fill="#e2e8f0">: </tspan><tspan fill="#a78bfa">true</tspan></text>
  <text x="78" y="294" fill="#e2e8f0" font-family="monospace, sans-serif" font-size="12">},</text>
  <text x="78" y="316" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"algoritmo_cubicaje"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"heuristic_3d_bin_packing_v2"</tspan></text>
  <text x="58" y="334" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">}</text>

  <!-- Endpoint 2 (Collapsed) -->
  <rect x="24" y="372" width="752" height="42" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/>
  <rect x="38" y="382" width="50" height="22" rx="4" fill="#0284c7"/>
  <text x="49" y="397" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">GET</text>
  <text x="100" y="397" fill="#f8fafc" font-family="monospace, sans-serif" font-size="13" font-weight="bold">/api/v1/cubicaje/flotas/{id}/capacidad</text>
  <text x="440" y="397" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Especificaciones de carga máxima por modelo</text>

  <!-- Footer bar -->
  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack Backend: Python · FastAPI · Pydantic V2 · Algoritmos de Optimización Heurística</text>
</svg>
"""

SVG_FINTECH = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0f1d"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="cardGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="800" height="480" rx="16" fill="url(#bgGrad2)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#334155" stroke-width="1"/>

  <!-- Window Header -->
  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <rect x="0" y="32" width="800" height="12" fill="#0f172a"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Window dots -->
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <text x="84" y="26" fill="#94a3b8" font-family="monospace, -apple-system, sans-serif" font-size="12">FastAPI / Django REST — Finanzas &amp; Analítica [Backend Service]</text>
  <rect x="660" y="12" width="120" height="20" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="0.8"/>
  <text x="672" y="26" fill="#10b981" font-family="monospace, sans-serif" font-size="10" font-weight="bold">JWT Bearer 🔒</text>

  <!-- Endpoint GET -->
  <rect x="24" y="60" width="752" height="300" rx="8" fill="url(#cardGrad2)" stroke="#38bdf8" stroke-width="1.5"/>
  <rect x="24" y="60" width="752" height="42" rx="8" fill="#0369a1" fill-opacity="0.3"/>
  <line x1="24" y1="102" x2="776" y2="102" stroke="#38bdf8" stroke-width="1"/>

  <rect x="38" y="70" width="54" height="22" rx="4" fill="#0284c7"/>
  <text x="49" y="85" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">GET</text>

  <text x="104" y="86" fill="#f8fafc" font-family="monospace, sans-serif" font-size="14" font-weight="bold">/api/v1/analytics/financial-kpis</text>
  <text x="410" y="85" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">Agregación en tiempo real y conversión multimoneda</text>

  <rect x="684" y="71" width="78" height="20" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
  <text x="696" y="85" fill="#34d399" font-family="monospace, sans-serif" font-size="11" font-weight="bold">200 OK</text>

  <text x="42" y="126" fill="#cbd5e1" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold" letter-spacing="0.5">PAYLOAD DE RESPUESTA (Tiempo de Ejecución SQL: 18.2ms):</text>

  <!-- JSON Code Window -->
  <rect x="42" y="136" width="716" height="208" rx="6" fill="#090d16" stroke="#334155" stroke-width="1"/>

  <text x="58" y="162" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">{</text>
  <text x="78" y="184" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"periodo"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"2026-Q1"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="206" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"total_revenue_usd"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">248900.50</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="228" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"transacciones_auditadas"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">18420</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="250" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"resumen_divisas"<tspan fill="#e2e8f0">: {</tspan></text>
  <text x="98" y="272" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"USD"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">142000.00</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#38bdf8">"COP"</tspan><tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">425000000.00</tspan><tspan fill="#e2e8f0">, </tspan><tspan fill="#38bdf8">"tasa_actualizada"</tspan><tspan fill="#e2e8f0">: </tspan><tspan fill="#a78bfa">true</tspan></text>
  <text x="78" y="294" fill="#e2e8f0" font-family="monospace, sans-serif" font-size="12">},</text>
  <text x="78" y="316" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"cache_status"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"HIT (TTL: 300s)"</tspan></text>
  <text x="58" y="334" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">}</text>

  <!-- Endpoint 2 -->
  <rect x="24" y="372" width="752" height="42" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="1"/>
  <rect x="38" y="382" width="58" height="22" rx="4" fill="#10b981"/>
  <text x="49" y="397" fill="#022c22" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">POST</text>
  <text x="108" y="397" fill="#f8fafc" font-family="monospace, sans-serif" font-size="13" font-weight="bold">/api/v1/analytics/reports/export-csv</text>
  <text x="450" y="397" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Generación asíncrona de reportes ejecutivos</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack Backend: Python · FastAPI · SQLAlchemy · PostgreSQL · Agregaciones SQL</text>
</svg>
"""

SVG_INVENTARIO = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a101f"/>
      <stop offset="100%" stop-color="#0e1726"/>
    </linearGradient>
    <linearGradient id="cardGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="800" height="480" rx="16" fill="url(#bgGrad3)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#334155" stroke-width="1"/>

  <!-- Window Header -->
  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <rect x="0" y="32" width="800" height="12" fill="#0f172a"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#1e293b" stroke-width="1.5"/>

  <!-- Window dots -->
  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <text x="84" y="26" fill="#94a3b8" font-family="monospace, -apple-system, sans-serif" font-size="12">Mobile API Gateway — Sync &amp; Inventory Management [FastAPI]</text>
  <rect x="650" y="12" width="130" height="20" rx="4" fill="#1e293b" stroke="#a78bfa" stroke-width="0.8"/>
  <text x="660" y="26" fill="#a78bfa" font-family="monospace, sans-serif" font-size="10" font-weight="bold">Offline-Sync 🔄</text>

  <!-- Endpoint POST Sync -->
  <rect x="24" y="60" width="752" height="300" rx="8" fill="url(#cardGrad3)" stroke="#10b981" stroke-width="1.5"/>
  <rect x="24" y="60" width="752" height="42" rx="8" fill="#064e3b" fill-opacity="0.4"/>
  <line x1="24" y1="102" x2="776" y2="102" stroke="#10b981" stroke-width="1"/>

  <rect x="38" y="70" width="58" height="22" rx="4" fill="#10b981"/>
  <text x="49" y="85" fill="#022c22" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">POST</text>

  <text x="108" y="86" fill="#f8fafc" font-family="monospace, sans-serif" font-size="14" font-weight="bold">/api/v1/sync/orders/batch</text>
  <text x="360" y="85" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="12">Sincronización bidireccional y resolución de conflictos</text>

  <rect x="684" y="71" width="78" height="20" rx="4" fill="#10b981" fill-opacity="0.2" stroke="#10b981" stroke-width="1"/>
  <text x="696" y="85" fill="#34d399" font-family="monospace, sans-serif" font-size="11" font-weight="bold">200 OK</text>

  <text x="42" y="126" fill="#cbd5e1" font-family="-apple-system, sans-serif" font-size="11" font-weight="bold" letter-spacing="0.5">RESPUESTA DE SINCRONIZACIÓN MÓVIL (Batch Size: 24 pedidos):</text>

  <!-- JSON Code Window -->
  <rect x="42" y="136" width="716" height="208" rx="6" fill="#090d16" stroke="#334155" stroke-width="1"/>

  <text x="58" y="162" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">{</text>
  <text x="78" y="184" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"sync_id"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"sync_9942a7bc"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="206" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"pedidos_procesados"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">24</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="228" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"conflictos_detectados"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">0</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="250" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"stock_actualizado"<tspan fill="#e2e8f0">: </tspan><tspan fill="#a78bfa">true</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="272" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"timestamp_servidor"<tspan fill="#e2e8f0">: </tspan><tspan fill="#34d399">"2026-03-24T17:15:00Z"</tspan><tspan fill="#e2e8f0">,</tspan></text>
  <text x="78" y="294" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">"proxima_sincronizacion_seg"<tspan fill="#e2e8f0">: </tspan><tspan fill="#f59e0b">120</tspan></text>
  <text x="58" y="316" fill="#94a3b8" font-family="monospace, sans-serif" font-size="12">}</text>

  <!-- Endpoint 2 -->
  <rect x="24" y="372" width="752" height="42" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="1"/>
  <rect x="38" y="382" width="50" height="22" rx="4" fill="#0284c7"/>
  <text x="49" y="397" fill="#ffffff" font-family="-apple-system, sans-serif" font-size="12" font-weight="900">GET</text>
  <text x="100" y="397" fill="#f8fafc" font-family="monospace, sans-serif" font-size="13" font-weight="bold">/api/v1/inventory/stock-alerts</text>
  <text x="380" y="397" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Notificaciones push de stock crítico para vendedores</text>

  <rect x="24" y="426" width="752" height="40" rx="8" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>
  <text x="42" y="450" fill="#64748b" font-family="monospace, sans-serif" font-size="11">Stack Backend: Python · FastAPI · SQLite/PostgreSQL · Autenticación JWT · REST API</text>
</svg>
"""

SVG_AI_AUDIT = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="100%">
  <defs>
    <linearGradient id="bgGrad4" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b0f19"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>

  <rect width="800" height="480" rx="16" fill="url(#bgGrad4)"/>
  <rect x="0.5" y="0.5" width="799" height="479" rx="16" fill="none" stroke="#334155" stroke-width="1"/>

  <rect x="0" y="0" width="800" height="44" rx="16" fill="#0f172a"/>
  <rect x="0" y="32" width="800" height="12" fill="#0f172a"/>
  <line x1="0" y1="44" x2="800" y2="44" stroke="#1e293b" stroke-width="1.5"/>

  <circle cx="24" cy="22" r="5" fill="#ef4444"/>
  <circle cx="42" cy="22" r="5" fill="#f59e0b"/>
  <circle cx="60" cy="22" r="5" fill="#10b981"/>

  <text x="84" y="26" fill="#94a3b8" font-family="monospace, -apple-system, sans-serif" font-size="12">Pipeline Arquitectura — Agentes de IA para Auditoría de Código [Diseño Técnico]</text>

  <!-- Flow boxes -->
  <!-- Step 1: Git Webhook -->
  <rect x="30" y="70" width="150" height="130" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.2"/>
  <text x="45" y="100" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12" font-weight="bold">01. Webhook</text>
  <text x="45" y="125" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Git Push / PR</text>
  <text x="45" y="150" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Detección de commits y diffs de código</text>

  <!-- Arrow 1 -->
  <line x1="180" y1="135" x2="220" y2="135" stroke="#38bdf8" stroke-width="2"/>
  <polygon points="220,135 212,130 212,140" fill="#38bdf8"/>

  <!-- Step 2: FastAPI Worker -->
  <rect x="220" y="70" width="160" height="130" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="1.2"/>
  <text x="235" y="100" fill="#10b981" font-family="monospace, sans-serif" font-size="12" font-weight="bold">02. Worker</text>
  <text x="235" y="125" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">FastAPI Ingestion</text>
  <text x="235" y="150" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Cola asíncrona y parseo AST de sintaxis</text>

  <!-- Arrow 2 -->
  <line x1="380" y1="135" x2="420" y2="135" stroke="#10b981" stroke-width="2"/>
  <polygon points="420,135 412,130 412,140" fill="#10b981"/>

  <!-- Step 3: LLM Evaluator -->
  <rect x="420" y="70" width="160" height="130" rx="10" fill="#1e293b" stroke="#a78bfa" stroke-width="1.2"/>
  <text x="435" y="100" fill="#a78bfa" font-family="monospace, sans-serif" font-size="12" font-weight="bold">03. Inferencia</text>
  <text x="435" y="125" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Modelos Locales</text>
  <text x="435" y="150" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Evaluación de patrones y seguridad OWASP</text>

  <!-- Arrow 3 -->
  <line x1="580" y1="135" x2="620" y2="135" stroke="#a78bfa" stroke-width="2"/>
  <polygon points="620,135 612,130 612,140" fill="#a78bfa"/>

  <!-- Step 4: Report -->
  <rect x="620" y="70" width="150" height="130" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="1.2"/>
  <text x="635" y="100" fill="#f59e0b" font-family="monospace, sans-serif" font-size="12" font-weight="bold">04. Feedback</text>
  <text x="635" y="125" fill="#f8fafc" font-family="-apple-system, sans-serif" font-size="13" font-weight="bold">Reporte en PR</text>
  <text x="635" y="150" fill="#94a3b8" font-family="-apple-system, sans-serif" font-size="11">Comentarios y parches sugeridos</text>

  <!-- Terminal Output in Design -->
  <rect x="30" y="220" width="740" height="230" rx="10" fill="#090d16" stroke="#334155" stroke-width="1"/>
  <text x="50" y="250" fill="#10b981" font-family="monospace, sans-serif" font-size="12">$ python -m ai_auditor.runner --repo ./backend --strict</text>
  <text x="50" y="280" fill="#f8fafc" font-family="monospace, sans-serif" font-size="12">[INFO] Pipeline de auditoría iniciado. Analizando 42 archivos de backend...</text>
  <text x="50" y="305" fill="#38bdf8" font-family="monospace, sans-serif" font-size="12">[ANALYSIS] Sintaxis AST verificada: 0 syntax errors.</text>
  <text x="50" y="330" fill="#f59e0b" font-family="monospace, sans-serif" font-size="12">[WARN] main.py: L345 - Token expira sin rotación forzada. Recomendación: refresh tokens.</text>
  <text x="50" y="355" fill="#34d399" font-family="monospace, sans-serif" font-size="12">[SUCCESS] Evaluación completada de forma automatizada. 0 vulnerabilidades críticas.</text>
  <text x="50" y="380" fill="#94a3b8" font-family="monospace, sans-serif" font-size="11">Pipeline automatizado en Python con integración continua (CI/CD).</text>
</svg>
"""

# Rutas de destino
dest_dirs = [
    r"d:\DESARROLLO INGENIERO DE SOFTWARE\SOFTWARE\PORTAFOLIO_PERSONAL\backend\uploads",
    r"d:\DESARROLLO INGENIERO DE SOFTWARE\SOFTWARE\PORTAFOLIO_PERSONAL\frontend\mi-app\assets\projects"
]

for d in dest_dirs:
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "cubicaje_swagger.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_CUBICAJE)
    with open(os.path.join(d, "dashboard_analytics_api.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_FINTECH)
    with open(os.path.join(d, "inventario_mobile_api.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_INVENTARIO)
    with open(os.path.join(d, "ai_audit_architecture.svg"), "w", encoding="utf-8") as f:
        f.write(SVG_AI_AUDIT)

print("Imágenes SVG de proyectos reales generadas exitosamente en backend/uploads y frontend/mi-app/assets/projects.")
