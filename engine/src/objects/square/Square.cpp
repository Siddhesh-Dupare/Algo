#include "Square.h"

Square::Square(int times) {
  resize(times);
}

void Square::createSquares(SDL_Renderer* renderer, float x, float y,
                           float w, float h, std::size_t gap,
                           float dx, float dy, Uint8 alpha) {
  if (!renderer) return;

  SDL_SetRenderDrawColor(renderer, 220, 60, 60, alpha);
  SDL_SetRenderDrawBlendMode(renderer, alpha != SDL_ALPHA_OPAQUE ? SDL_BLENDMODE_BLEND
                                                                  : SDL_BLENDMODE_NONE);

  for (std::size_t i = 0; i < rects_.size(); ++i) {
    rects_[i] = SDL_FRect{x + dx + static_cast<float>(i) * (w + static_cast<float>(gap)),
                          y + dy, w, h};
    SDL_RenderFillRect(renderer, &rects_[i]);
  }

  SDL_SetRenderDrawBlendMode(renderer, SDL_BLENDMODE_NONE);
}
