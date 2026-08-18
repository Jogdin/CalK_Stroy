from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .routers.api import api_router

app = FastAPI(
    title="CalK_Stroy API — Инженерные расчеты по СП/СНиП РФ",
    description="""
# Инженерная платформа строительных калькуляторов «CalK_Stroy» (Single Source of Truth)

Серверный REST API для выполнения проверочных и проектных расчетов ОВиК и строительной физики в строгом соответствии с нормативной базой РФ:
- **СП 131.13330.2025** — Строительная климатология
- **СП 50.13330.2024** — Тепловая защита зданий
- **СП 60.13330.2020** — Отопление, вентиляция и кондиционирование воздуха
- **СП 7.13130.2013** — Противодымная вентиляция и подпор воздуха
- **ГОСТ EN 378-1-2014** — Безопасность холодильных систем
- **Методики ВНИИПО МЧС РФ**
    """,
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Настройка CORS для разрешения запросов с локального фронтенда
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключение API v1
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", tags=["Корень"])
def root():
    return {
        "project": "CalK_Stroy Engineering Calculation Engine",
        "version": settings.VERSION,
        "swagger_documentation": "http://127.0.0.1:8000/docs",
        "openapi_json": f"http://127.0.0.1:8000{settings.API_V1_STR}/openapi.json",
        "api_v1_health": f"http://127.0.0.1:8000{settings.API_V1_STR}/health"
    }
