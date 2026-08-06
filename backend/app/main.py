from fastapi import FastAPI
from app.api.routes import api_router

app = FastAPI(
    title="AstraPlan AI",
    description="AI-powered Space Mission Planner",
    version="1.0.0",
)

app.include_router(api_router, prefix="/api/v1")


@app.get("/")
def root():
    return {"message": "Welcome to AstraPlan AI 🚀"}


@app.get("/health")
def health():
    return {"status": "healthy"}