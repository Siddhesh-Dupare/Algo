#pragma once

#include <SDL3/SDL.h>
#include "./config.h"
#include "./objects/square/Square.h"
#include "./reading/ReadJson.h"

class App {
private:
  SDL_Window* m_window;
  SDL_Renderer* m_renderer;

  bool running;

  void destroy();

  ReadJson read;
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
