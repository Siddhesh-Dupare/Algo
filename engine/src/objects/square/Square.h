#pragma once

#include <SDL3/SDL.h>
#include <SDL3_ttf/SDL_ttf.h>
#include <SDL3_image/SDL_image.h>
#include <vector>
#include <cstddef>
#include <string>
#include "../../components/text/Text.h"

class Square {
public:
  Square() = default;
  explicit Square(int times);
  ~Square();

  void resize(int times) {
    rects.resize(static_cast<std::size_t>(times));
  }
  void createSquares(SDL_Renderer* m_renderer, float x, float y, float w, float h, std::size_t gap);
  bool loadTexture(SDL_Renderer* renderer, const std::string& path);
private:
  std::vector<SDL_FRect> rects;

  SDL_Texture* texture { nullptr };
};
