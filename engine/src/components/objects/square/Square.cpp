#include "Square.h"

void Square::createSquares(SDL_Renderer* m_renderer, float x, float y, float w, float h, std::size_t gap) {

  SDL_SetRenderDrawColor(m_renderer, 255, 0, 0, SDL_ALPHA_OPAQUE);

  for (std::size_t i = 0; i < rects.size(); i++) {
    rects[i].x = x + (static_cast<float>(i) * (w + gap));
    rects[i].y = y;
    rects[i].w = w;
    rects[i].h = h;

    SDL_RenderFillRect(m_renderer, &rects[i]);
  }
}
