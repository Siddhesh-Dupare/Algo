#include "FrameRenderer.h"

#include <algorithm>
#include <string>
#include <vector>

namespace {
constexpr float kBoxX = 100.0f;
constexpr float kBoxW = 100.0f;
constexpr float kBoxH = 100.0f;
constexpr std::size_t kGap = 10;

std::vector<std::string> labelsFor(const Initialization& init) {
  std::vector<std::string> labels;

  if (init.value.is_array()) {
    for (const auto& v : init.value)
      labels.push_back(v.dump());
  } else if (!init.value.is_null()) {
    labels.push_back(init.value.dump());
  }

  // Keep the box count in sync with `size` when the two disagree.
  if (init.size > 0) {
    labels.resize(static_cast<std::size_t>(init.size));
  }
  return labels;
}

std::vector<std::string> labelsFor(const Declaration& decl) {
  std::vector<std::string> labels;
  if (decl.size > 0)
    labels.assign(static_cast<std::size_t>(decl.size), "");
  return labels;
}

} // namespace

FrameRenderer::FrameRenderer(SDL_Renderer* renderer)
    : m_renderer{renderer},
      text{FONT_DIR "/SourceCodePro-Medium.ttf", 28} {}

FrameRenderer::~FrameRenderer() = default;

void FrameRenderer::draw(const Frame& frame) {
  float y = kBoxX;
  for (const Phases& phase : frame.phases) {
    drawPhaseSquares(phase, y);
    y += kBoxH + static_cast<float>(kGap) + 20.0f;
  }
}

void FrameRenderer::drawPhaseSquares(const Phases& phase, float y) {
  std::vector<std::string> labels;

  if (const auto* init = std::get_if<Initialization>(&phase)) {
    labels = labelsFor(*init);
  } else if (const auto* decl = std::get_if<Declaration>(&phase)) {
    labels = labelsFor(*decl);
  } else {
    return;
  }

  square.resize(static_cast<int>(labels.size()));
  square.createSquares(m_renderer, kBoxX, y, kBoxW, kBoxH, kGap);

  // Draw the value text inside each square.
  for (std::size_t i = 0; i < square.rects().size(); ++i) {
    if (i >= labels.size() || labels[i].empty()) continue;
    SDL_Texture* tex = text.renderText(m_renderer, labels[i].c_str(), square.rects()[i]);
    if (tex) SDL_DestroyTexture(tex);
  }
}
