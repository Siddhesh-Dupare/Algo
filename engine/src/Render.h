#pragma once

#include <cstddef>
#include "./objects/square/Square.h"
#include "./reading/JsonManager.h"

class Render {
public:

private:
  std::size_t currentFrame = 0;
  bool playing = false;

  double frameTimer;
  static constexpr double FRAME_SECONDS = 1.5;
public:
  void loadRender
  void updateFrame(const Frame& frame);
};
