type JsonObject = Record<string, unknown>;

const ACTION_TYPES = [
  "initialization",
  "comparison",
  "update",
  "result",
] as const;
type ActionType = (typeof ACTION_TYPES)[number];

export class InvalidAnimationError extends Error {}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function objectAt(value: unknown, path: string): JsonObject {
  if (!isObject(value)) {
    throw new InvalidAnimationError(`${path} must be an object.`);
  }
  return value;
}

function stringAt(object: JsonObject, key: string, path: string): string {
  const value = object[key];
  if (typeof value !== "string") {
    throw new InvalidAnimationError(`${path}.${key} must be a string.`);
  }
  return value;
}

function integerAt(
  object: JsonObject,
  key: string,
  path: string,
  fallback?: number,
): number {
  const value = object[key] ?? fallback;
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new InvalidAnimationError(`${path}.${key} must be an integer.`);
  }
  return value;
}

function transitionAt(value: unknown, path: string): JsonObject {
  const transition = objectAt(value, path);
  return {
    enter: stringAt(transition, "enter", path),
    exit: stringAt(transition, "exit", path),
    durationMs: integerAt(transition, "durationMs", path),
  };
}

function renderInfoAt(
  value: unknown,
  action: ActionType,
  path: string,
): JsonObject {
  const renderInfo = isObject(value) ? value : {};
  const objectType =
    renderInfo.objectType ?? (action === "initialization" ? "row" : "square");

  if (objectType !== "row" && objectType !== "square") {
    throw new InvalidAnimationError(`${path}.objectType is not supported.`);
  }
  if (action !== "initialization" && objectType !== "square") {
    throw new InvalidAnimationError(`${path}.objectType must be "square".`);
  }

  const result: JsonObject = {
    x: integerAt(renderInfo, "x", path, 0),
    y: integerAt(renderInfo, "y", path, 0),
    objectType,
    boxWidth: integerAt(renderInfo, "boxWidth", path, 90),
    boxHeight: integerAt(renderInfo, "boxHeight", path, 90),
    gap: integerAt(renderInfo, "gap", path, 10),
  };

  if (action === "initialization") {
    const highlightIndex = renderInfo.highlightIndex;
    if (
      highlightIndex !== undefined &&
      highlightIndex !== null &&
      (typeof highlightIndex !== "number" || !Number.isInteger(highlightIndex))
    ) {
      throw new InvalidAnimationError(
        `${path}.highlightIndex must be an integer or null.`,
      );
    }
    result.highlightIndex = highlightIndex ?? null;
  } else if (action === "comparison") {
    result.highlightIndex = integerAt(renderInfo, "highlightIndex", path, 0);
    result.pointerX = integerAt(renderInfo, "pointerX", path, 0);
    result.pointerY = integerAt(renderInfo, "pointerY", path, 0);
    const highlightColor = renderInfo.highlightColor;
    if (highlightColor !== undefined && highlightColor !== null) {
      if (typeof highlightColor !== "string") {
        throw new InvalidAnimationError(
          `${path}.highlightColor must be a string.`,
        );
      }
      result.highlightColor = highlightColor;
    }
  }

  return result;
}

function normalizeFrame(frameValue: unknown, frameKey: string): JsonObject {
  const frame = objectAt(frameValue, frameKey);

  if (
    typeof frame.type === "string" &&
    ACTION_TYPES.includes(frame.type as ActionType) &&
    !ACTION_TYPES.some((action) => action in frame)
  ) {
    const action = frame.type as ActionType;
    const payload = { ...frame };
    const dataType = payload.dataType ?? payload.variableType;
    delete payload.dataType;
    delete payload.variableType;
    payload.type = typeof dataType === "string" ? dataType : "unknown";
    return { [action]: payload };
  }

  const actions = ACTION_TYPES.filter((action) => action in frame);
  if (actions.length !== 1) {
    throw new InvalidAnimationError(
      `${frameKey} must contain exactly one supported action.`,
    );
  }

  const action = actions[0];
  const rawPayload = objectAt(frame[action], `${frameKey}.${action}`);
  const payload = { ...rawPayload };
  if (payload.type === action) {
    const dataType = payload.dataType ?? payload.variableType;
    payload.type = typeof dataType === "string" ? dataType : "unknown";
  }

  const path = `${frameKey}.${action}`;
  const normalized: JsonObject = {
    type: stringAt(payload, "type", path),
    name: stringAt(payload, "name", path),
    value: stringAt(payload, "value", path),
  };

  if (action === "initialization") {
    normalized.size = integerAt(payload, "size", path);
  } else if (action === "comparison") {
    normalized.index = integerAt(payload, "index", path);
    normalized.target = integerAt(payload, "target", path);
    if (typeof payload.result !== "boolean") {
      throw new InvalidAnimationError(`${path}.result must be a boolean.`);
    }
    normalized.result = payload.result;
    normalized.message = stringAt(payload, "message", path);
  } else if (action === "update") {
    normalized.indexChange = integerAt(payload, "indexChange", path);
  } else {
    normalized.index = integerAt(payload, "index", path);
    normalized.message = stringAt(payload, "message", path);
  }

  normalized.renderInfo = renderInfoAt(
    payload.renderInfo,
    action,
    `${path}.renderInfo`,
  );
  normalized.transition = transitionAt(
    payload.transition,
    `${path}.transition`,
  );

  return { [action]: normalized };
}

export function normalizeAnimation(value: unknown): Record<string, JsonObject> {
  const data = objectAt(value, "Animation");
  const frames: Record<string, JsonObject> = {};

  for (const [key, frame] of Object.entries(data)) {
    if (key.startsWith("frame_")) {
      frames[key] = normalizeFrame(frame, key);
    }
  }

  if (Object.keys(frames).length === 0) {
    throw new InvalidAnimationError("Animation JSON contains no frames.");
  }

  return frames;
}
