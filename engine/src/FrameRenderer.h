#pragma once

#include <SDL3/SDL.h>
#include "./schema/Schema.h"
#include "./objects/square/Square.h"

class FrameRenderer {
public:
  explicit FrameRenderer(SDL_Renderer* renderer) : m_renderer{renderer} {}
  ~FrameRenderer() = default;
  void draw(const Frame& frame);

private:
  SDL_Renderer* m_renderer;
  Square square;
};
