from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


# --- RenderInfo for each action type ---

class InitRenderInfo(BaseModel):
    x: int = 0
    y: int = 0
    objectType: Literal["row", "square"] = "row"
    boxWidth: int = 90
    boxHeight: int = 90
    gap: int = 10
    highlightIndex: Optional[int] = None


class ComparisonRenderInfo(BaseModel):
    x: int = 0
    y: int = 0
    objectType: Literal["square"] = "square"
    boxWidth: int = 90
    boxHeight: int = 90
    gap: int = 10
    highlightIndex: int
    highlightColor: Optional[str] = None
    pointerX: int = 0
    pointerY: int = 0


class UpdateRenderInfo(BaseModel):
    x: int = 0
    y: int = 0
    objectType: Literal["square"] = "square"
    boxWidth: int = 90
    boxHeight: int = 90
    gap: int = 10


class ResultRenderInfo(BaseModel):
    x: int = 0
    y: int = 0
    objectType: Literal["square"] = "square"
    boxWidth: int = 90
    boxHeight: int = 90
    gap: int = 10


# --- Transition (shared) ---

class Transition(BaseModel):
    enter: str
    exit: str
    durationMs: int


# --- Action Payloads ---

class Initialization(BaseModel):
    type: str
    name: str
    value: str
    size: int
    renderInfo: InitRenderInfo
    transition: Transition


class Comparison(BaseModel):
    type: str
    name: str
    value: str
    index: int
    target: int
    result: bool
    message: str
    renderInfo: ComparisonRenderInfo
    transition: Transition


class Update(BaseModel):
    type: str
    name: str
    value: str
    indexChange: int
    renderInfo: UpdateRenderInfo
    transition: Transition


class Result(BaseModel):
    type: str
    name: str
    value: str
    index: int
    message: str
    renderInfo: ResultRenderInfo
    transition: Transition


# --- Frame: exactly one action type ---

class Frame(BaseModel):
    initialization: Optional[Initialization] = None
    comparison: Optional[Comparison] = None
    update: Optional[Update] = None
    result: Optional[Result] = None

    # Ensure exactly one action is present
    def model_post_init(self, __context):
        actions = [
            self.initialization is not None,
            self.comparison is not None,
            self.update is not None,
            self.result is not None,
        ]
        if sum(actions) != 1:
            raise ValueError("Frame must contain exactly one of: initialization, comparison, update, result")


# --- Root: dict of frame_1, frame_2, ... ---

class AnimationSchema(BaseModel):
    # Dynamic frame keys: frame_1, frame_2, etc.
    # We use a dict with string keys and Frame values
    frames: dict[str, Frame] = Field(default_factory=dict)

    # Allow extra fields for flexibility (frame_1, frame_2, ...)
    model_config = ConfigDict(extra="allow")

    def __getitem__(self, key: str) -> Frame:
        return self.frames[key]

    def __setitem__(self, key: str, value: Frame):
        self.frames[key] = value

    def __iter__(self):
        return iter(self.frames)

    def items(self):
        return self.frames.items()

    def values(self):
        return self.frames.values()

    def keys(self):
        return self.frames.keys()


# --- Helper to validate a plain dict (e.g., from JSON) ---

def validate_animation_json(data: dict) -> AnimationSchema:
    """
    Validate a JSON-decoded dict against the animation schema.
    Returns an AnimationSchema instance or raises ValidationError.
    """
    # Convert flat frame_1, frame_2... dict into frames dict
    frames = {}
    for k, v in data.items():
        if k.startswith("frame_"):
            if not isinstance(v, dict):
                raise ValueError(f"{k} must contain a frame object")
            frames[k] = Frame.model_validate(v)
        else:
            # Ignore or handle unexpected top-level keys
            pass

    if not frames:
        raise ValueError("Animation JSON must contain at least one frame")

    return AnimationSchema(frames=frames)
