import logging

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from src.ai.response import generate_animation

logger = logging.getLogger(__name__)
app = FastAPI(title="AlgoLens Generator")


class GenerateRequest(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    code: str = Field(min_length=1, max_length=100_000)


@app.post("/generate")
def generate(request: GenerateRequest) -> dict:
    if not request.code.strip():
        raise HTTPException(status_code=422, detail="Source code cannot be blank.")

    try:
        animation = generate_animation(request.code, request.filename)
    except (RuntimeError, ValueError) as error:
        logger.exception("Failed to generate an animation for %s", request.filename)
        raise HTTPException(
            status_code=502,
            detail=str(error),
        ) from error

    return {"animation": animation}
