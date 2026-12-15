#pragma once

#include <SDL3/SDL.h>
#include "schema/Schema.h"
#include "components/text/Text.h"
#include "objects/square/Square.h"

class FrameRenderer {
public:
  explicit FrameRenderer(SDL_Renderer* renderer);
  ~FrameRenderer();

  FrameRenderer(const FrameRenderer&) = delete;
  FrameRenderer& operator=(const FrameRenderer&) = delete;

  void draw(const Frame& frame);

private:
  void drawPhaseSquares(const Phases& phase, float y);

  SDL_Renderer* m_renderer;
  Square square;
  Text text;
};
