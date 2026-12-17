#include "FrameRenderer.h"

#include <algorithm>
#include <cmath>
#include <string>
#include <type_traits>
#include <utility>
#include <vector>

namespace {

float clamp01(float v) { return std::max(0.0f, std::min(1.0f, v)); }

float easeOutCubic(float t) {
  const float u = 1.0f - t;
  return 1.0f - u * u * u;
}

// Extra vertical space around a box so its slot has room for a message above
// it without touching the frame in the slot above. History slots are exactly
// this tall, so every frame gets an identical, evenly spaced slot. Boxes
// render at their authored size: a stack taller than the window is
// bottom-anchored and spills off the top — drag to pan back up to it.
constexpr float kSlotPadding = 70.0f;

// How long the stack takes to re-center / glide up when a new frame appears.
constexpr float kSlideMs = 500.0f;

// Shared visual state for one phase, extracted regardless of variant type.
struct PhaseVisual {
  RenderInfo renderInfo;
  Transition transition;
  std::vector<std::string> labels;
  int count = 0;
  std::string message;
  bool isComparison = false;
};

std::size_t countOf(const Initialization& p) { return p.size > 0 ? static_cast<std::size_t>(p.size) : 0; }
std::size_t countOf(const Declaration& p) { return p.size > 0 ? static_cast<std::size_t>(p.size) : 0; }
std::size_t countOf(const Comparison&) { return 1; }
std::size_t countOf(const Update&) { return 1; }
std::size_t countOf(const Result&) { return 1; }
std::size_t countOf(const UnknownPhase&) { return 0; }

std::vector<std::string> labelsFor(const Initialization& init) {
  std::vector<std::string> labels;
  if (init.value.is_array()) {
    for (const auto& v : init.value) labels.push_back(v.dump());
  } else if (!init.value.is_null()) {
    labels.push_back(init.value.dump());
  }
  if (init.size > 0) labels.resize(static_cast<std::size_t>(init.size));
  return labels;
}

std::vector<std::string> labelsFor(const Declaration&) {
  return {}; // declared but uninitialized: empty boxes
}

std::vector<std::string> labelsFor(const Comparison& cmp) {
  return {cmp.value.is_null() ? std::string{} : cmp.value.dump()};
}

std::vector<std::string> labelsFor(const Update& upd) {
  return {upd.value.is_null() ? std::string{} : upd.value.dump()};
}

std::vector<std::string> labelsFor(const Result& res) {
  return {res.value.is_null() ? std::string{} : res.value.dump()};
}

std::vector<std::string> labelsFor(const UnknownPhase&) { return {}; }

PhaseVisual visualOf(const Phases& phase) {
  return std::visit(
      [](const auto& p) {
        PhaseVisual v;
        v.renderInfo = p.renderInfo;
        v.transition = p.transition;
        v.labels = labelsFor(p);
        v.count = static_cast<int>(countOf(p));
        if constexpr (std::is_same_v<std::decay_t<decltype(p)>, Comparison>) {
          v.isComparison = true;
          v.message = p.message;
        } else if constexpr (std::is_same_v<std::decay_t<decltype(p)>, Result>) {
          v.message = p.message;
        }
        return v;
      },
      phase);
}

int durationOf(const Phases& phase) {
  return std::visit([](const auto& p) { return p.transition.durationMs; }, phase);
}

// Start offset (dx, dy) + alpha for a box at progress t (0 = start, 1 = settled).
void animationOffset(const std::string& name, float t, float boxH,
                     float& dx, float& dy, Uint8& alpha) {
  dx = 0.0f;
  dy = 0.0f;
  alpha = SDL_ALPHA_OPAQUE;
  const float eased = easeOutCubic(t);

  if (name == "fadeIn") {
    alpha = static_cast<Uint8>(255.0f * eased);
  } else if (name == "slideDownFadeIn") {
    dy = (1.0f - eased) * -60.0f; // drops in from above
    alpha = static_cast<Uint8>(255.0f * eased);
  } else if (name == "slideUpFadeIn" || name == "moveUp") {
    dy = (1.0f - eased) * boxH; // rises from below
    alpha = static_cast<Uint8>(255.0f * eased);
  } else if (name == "valueChangeSlideRight" || name == "moveHighlightRight") {
    dx = (1.0f - eased) * 40.0f; // slides in from the right
  } else if (name == "popIn") {
    // No offset; the box simply appears (scale-pop needs texture scaling).
  }
  // "highlightInPlace", "highlightFound", "stay": no motion.
}

// Downward triangle just above `box`, centred on the box.
void drawPointer(SDL_Renderer* renderer, const SDL_FRect& box) {
  const float px = box.x + box.w * 0.5f;
  const float tipY = box.y - 4.0f;
  const float topY = tipY - 18.0f;

  const SDL_FColor color{1.0f, 0.86f, 0.31f, 1.0f};
  const SDL_Vertex verts[] = {
      SDL_Vertex{{px - 14.0f, topY}, color, {0, 0}},
      SDL_Vertex{{px + 14.0f, topY}, color, {0, 0}},
      SDL_Vertex{{px, tipY}, color, {0, 0}}};
  SDL_RenderGeometry(renderer, nullptr, verts, 3, nullptr, 0);
}

// Message centred horizontally in the window (plus panX_), just above `boxTop`.
void drawMessage(SDL_Renderer* renderer, Text& text, const std::string& message,
                 float windowWidth, float panX, float boxTop) {
  if (message.empty()) return;
  constexpr float kMessageH = 80.0f;
  const float w = std::min(560.0f, windowWidth);
  const SDL_FRect bounds{(windowWidth - w) * 0.5f + panX, boxTop - kMessageH - 12.0f, w, kMessageH};
  SDL_Texture* tex = text.renderText(
      renderer, message.c_str(), bounds, static_cast<std::size_t>(w));
  if (tex) SDL_DestroyTexture(tex);
}

bool hasPointer(const RenderInfo& info) {
  return info.pointerX.has_value() || info.pointerY.has_value();
}

} // namespace

FrameRenderer::FrameRenderer(SDL_Renderer* renderer)
    : m_renderer{renderer},
      text{std::string(FONT_DIR) + "/SourceCodePro-Medium.ttf", 28} {
  if (!text.isLoaded())
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Text will not render: font failed to load");
}

FrameRenderer::~FrameRenderer() = default;

void FrameRenderer::drawHistory(const std::vector<Frame>& history,
                                double frameSeconds,
                                float windowWidth,
                                float windowHeight) {
  if (history.empty()) return;
  if (windowWidth <= 0.0f) windowWidth = 800.0f;
  if (windowHeight <= 0.0f) windowHeight = 600.0f;

  const float elapsedMs = static_cast<float>(frameSeconds * 1000.0);

  // Count drawable phases only — empty/unknown phases occupy no slot.
  float drawableCount = 0.0f;
  for (const Frame& frame : history)
    for (const Phases& phase : frame.phases)
      if (visualOf(phase).count > 0) drawableCount += 1.0f;

  // Slide progress for the whole stack: 0 -> 1 over the first kSlideMs of
  // the newest frame. Older frames glide from where the previous (one frame
  // shorter) centred stack put them to their slot in the new stack.
  const float slideEase = easeOutCubic(clamp01(elapsedMs / kSlideMs));

  // One slot height for the whole stack (see fit logic below). Every frame
  // is centred in its slot, so differing box sizes still line up on a
  // perfectly even grid.
  float slotHeight = 0.0f;
  for (const Frame& frame : history)
    for (const Phases& phase : frame.phases) {
      const PhaseVisual v = visualOf(phase);
      if (v.count > 0) slotHeight = std::max(slotHeight, v.renderInfo.boxHeight);
    }
  slotHeight += kSlotPadding;
  if (slotHeight <= kSlotPadding) slotHeight = 100.0f + kSlotPadding;

  // Stack height and widest row, for anchoring and pan clamping below.
  float widestRow = 0.0f;
  for (const Frame& frame : history)
    for (const Phases& phase : frame.phases) {
      const PhaseVisual v = visualOf(phase);
      if (v.count <= 0) continue;
      const float rowW = static_cast<float>(v.count) * v.renderInfo.boxWidth +
                         static_cast<float>(v.count - 1) * static_cast<float>(v.renderInfo.gap);
      widestRow = std::max(widestRow, rowW);
    }
  const float stackHeight = drawableCount * slotHeight;

  // Clamp the drag pan so content can be scrolled but never pushed fully
  // out of view. Axes where the content fits stay locked at the default
  // centred position (pan range collapses to 0).
  {
    const float maxOverX = std::max(0.0f, widestRow - windowWidth);
    const float maxOverY = std::max(0.0f, stackHeight - windowHeight);
    panX_ = std::clamp(panX_, -maxOverX, maxOverX);
    panY_ = std::clamp(panY_, -maxOverY, maxOverY);
  }

  const float n = static_cast<float>(history.size());
  // Default (panY == 0) top of a stack of `count` slots: centred when it
  // fits, bottom-anchored when it overflows (older frames spill off the
  // top). Pan shifts it, clamped above.
  auto stackTop = [&](float count) {
    const float h = count * slotHeight;
    const float base = (h <= windowHeight)
                           ? windowHeight * 0.5f - h * 0.5f
                           : windowHeight - h;
    return base + panY_;
  };

  // Draw oldest first so newer frames paint on top.
  for (std::size_t i = 0; i < history.size(); ++i) {
    const bool isCurrent = (i + 1 == history.size());
    const float settledTop = stackTop(n) + static_cast<float>(i) * slotHeight;

    float slotTop = settledTop;
    float animProgress = 1.0f;

    if (isCurrent) {
      // Enter animation is resolved per phase inside drawPhaseSquares
      // using this frame's transition.enter; the stack re-centring above
      // plays simultaneously.
      const int dur = history[i].phases.empty() ? 500 : std::max(1, durationOf(history[i].phases.back()));
      animProgress = clamp01(elapsedMs / static_cast<float>(dur));
    } else {
      // Start where the previous stack (without the newest frame) had this
      // frame, and glide up to its new slot as the slide plays.
      const float previousTop = stackTop(n - 1.0f) + static_cast<float>(i) * slotHeight;
      slotTop = previousTop + (settledTop - previousTop) * slideEase;
      animProgress = 1.0f; // settled; only the stack slide moves it
    }

    drawFrame(history[i], slotTop, slotHeight, windowWidth, isCurrent, animProgress);
  }
}

void FrameRenderer::drawFrame(const Frame& frame, float slotTop, float slotHeight,
                              float windowWidth, bool animateIn, float animProgress) {
  float phaseY = slotTop;
  for (const Phases& phase : frame.phases) {
    drawPhaseSquares(phase, phaseY, slotHeight, windowWidth, animateIn, animProgress);
    // A frame normally holds one phase, so this never advances; if it ever
    // holds several, later phases stack directly below the previous one.
    const PhaseVisual v = visualOf(phase);
    if (v.count > 0) phaseY += slotHeight;
  }
}

void FrameRenderer::drawPhaseSquares(const Phases& phase, float slotTop,
                                     float slotHeight, float windowWidth,
                                     bool animateIn, float animProgress) {
  const PhaseVisual v = visualOf(phase);
  if (v.count <= 0) return;

  const RenderInfo& info = v.renderInfo;
  square.resize(v.count);

  float dx = 0.0f, dy = 0.0f;
  Uint8 alpha = SDL_ALPHA_OPAQUE;

  if (animateIn && animProgress < 1.0f)
    animationOffset(v.transition.enter, animProgress, info.boxHeight, dx, dy, alpha);

  // Centred placement — the x/y authored in renderInfo no longer position
  // the phase. The row (one box or many) is centred horizontally in the
  // window (plus panX_), and the box is centred vertically in its slot.
  const float rowWidth = static_cast<float>(v.count) * info.boxWidth +
                         static_cast<float>(v.count - 1) * static_cast<float>(info.gap);
  const float baseX = (windowWidth - rowWidth) * 0.5f + panX_;
  const float baseY = slotTop + (slotHeight - info.boxHeight) * 0.5f;
  square.createSquares(m_renderer, baseX, baseY, info.boxWidth, info.boxHeight,
                       info.gap, dx, dy, alpha);

  // --- highlight one box (comparison frames) ---
  const SDL_FRect* highlighted = nullptr;
  if (info.highlightIndex) {
    const int idx = *info.highlightIndex;
    if (idx >= 0 && static_cast<std::size_t>(idx) < square.rects().size()) {
      SDL_Color color{255, 200, 40, 255}; // default: yellow
      if (info.highlightColor == "green") color = {60, 220, 90, 255};
      const SDL_FRect& r = square.rects()[static_cast<std::size_t>(idx)];
      SDL_SetRenderDrawColor(m_renderer, color.r, color.g, color.b, SDL_ALPHA_OPAQUE);
      SDL_RenderFillRect(m_renderer, &r);
      highlighted = &r;
    }
  }

  // --- text inside each box ---
  for (std::size_t i = 0; i < square.rects().size(); ++i) {
    if (i >= v.labels.size() || v.labels[i].empty()) continue;
    SDL_Texture* tex = text.renderText(m_renderer, v.labels[i].c_str(), square.rects()[i]);
    if (tex) SDL_DestroyTexture(tex);
  }

  // --- pointer arrow + optional message (follow the centred box) ---
  if (hasPointer(info) && !square.rects().empty()) {
    // Point at the highlighted box when there is one, else the first box.
    drawPointer(m_renderer, highlighted ? *highlighted : square.rects().front());
  }
  if (animateIn && !square.rects().empty())
    drawMessage(m_renderer, text, v.message, windowWidth, panX_, square.rects().front().y);
}
