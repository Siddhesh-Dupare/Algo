#include "Square.h"

Square::Square(int times) {
  resize(times);
}

void Square::createSquares(SDL_Renderer* renderer, float x, float y,
                           float w, float h, std::size_t gap) {
  if (!renderer) return;

  SDL_SetRenderDrawColor(renderer, 220, 60, 60, SDL_ALPHA_OPAQUE);

  for (std::size_t i = 0; i < rects_.size(); ++i) {
    rects_[i] = SDL_FRect{x + static_cast<float>(i) * (w + static_cast<float>(gap)),
                          y, w, h};
    SDL_RenderFillRect(renderer, &rects_[i]);
  }
}
