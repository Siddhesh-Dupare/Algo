#include "FrameRenderer.h"

void FrameRenderer::draw(const Frame& frame) {
  for (const Phases& phases : frame.phases) {
    if (const auto* init = std::get_if<Initialization>(&phases)) {
      square.resize(init->size);
      square.createSquares(m_renderer, 100, 100, 100, 100, 10);
    }
    else if (const auto* decl = std::get_if<Declaration>(&phases)) {
      square.resize(decl->size);
      square.createSquares(m_renderer, 100, 200, 100, 100, 10);
    }
    else {
      square.resize(0);
      square.createSquares(m_renderer, 0, 0, 0, 0, 0);
    }
  }
}
