import os


def configured_origins() -> list[str]:
    raw = os.getenv("ASTRAPLAN_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,https://astra-plan-ai.vercel.app")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


def mission_crud_enabled() -> bool:
    """Keep server-side mission storage opt-in for public/demo deployments."""
    return os.getenv("ASTRAPLAN_ENABLE_MISSION_CRUD", "false").strip().lower() in {
        "1", "true", "yes", "on"
    }
