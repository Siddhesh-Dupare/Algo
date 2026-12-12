#pragma once

#include <SDL3/SDL.h>
#include <vector>
#include <cstddef>

class Square {
private:
  std::vector<SDL_FRect> rects;
public:
  Square() = default;
  explicit Square(int times);

  void resize(int times) {
    rects.resize(static_cast<std::size_t>(times));
  }
  void createSquares(SDL_Renderer* m_renderer, float x, float y, float w, float h, std::size_t gap);
};
