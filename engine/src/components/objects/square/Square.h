#pragma once

#include <SDL3/SDL.h>
#include <cstddef>
#include <vector>

class Square {
public:
  Square() = default;
  explicit Square(int times);

  void resize(int times) {
    rects_.resize(times > 0 ? static_cast<std::size_t>(times) : 0);
  }

  // Lays out and draws rects().size() squares starting at (x, y), shifted
  // by (dx, dy) — used for enter/exit transition animation.
  void createSquares(SDL_Renderer* renderer, float x, float y, float w, float h,
                     std::size_t gap, float dx = 0.0f, float dy = 0.0f,
                     Uint8 alpha = SDL_ALPHA_OPAQUE);

  const std::vector<SDL_FRect>& rects() const { return rects_; }

private:
  std::vector<SDL_FRect> rects_;
};
