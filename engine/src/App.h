#pragma once

#include <SDL3/SDL.h>
#include "./config.h"
#include "./components/json/JsonManager.h"
#include "./components/render/Playback.h"
#include "./components/render/FrameRenderer.h"
#include <iostream>
#include <cstddef>

class App {
private:
  SDL_Window* m_window;
  SDL_Renderer* m_renderer;

  bool running;
  void destroy();

  JsonManager jsonManager;

  std::unique_ptr<Playback> playback;
  std::unique_ptr<FrameRenderer> frameRenderer;

public:
  App();
  ~App();

  bool isRunning() { return running; }

  void init();
  void handleEvents();
  void render();
  void update(double FIXED_DT);
};
