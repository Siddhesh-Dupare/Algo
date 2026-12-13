#pragma once

#include <SDL3/SDL.h>
#include "./config.h"
#include "./objects/square/Square.h"
#include "./reading/JsonManager.h"
#include "./schema/Schema.h"
#include <iostream>
#include <cstddef>

class App {
private:
  SDL_Window* m_window;
  SDL_Renderer* m_renderer;

  bool running;
  void destroy();

  JsonManager jsonManager;

  // sequence rendering
  std::size_t currentFrame = 0;
  bool playing = false;

  double frameTimer = 0.0;
  static constexpr double FRAME_SECONDS = 1.5;

  void drawFrame(const Frame& frame);

  Square square;

public:
  App();
  ~App();

  bool isRunning() { return running; }

  void init();
  void handleEvents();
  void render();
  void update(double FIXED_DT);
};
