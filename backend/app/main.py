from fastapi import FastAPI

app = FastAPI(
    title="AstraPlan AI",
    description="AI-powered Space Mission Planner",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "Welcome to AstraPlan AI 🚀"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }