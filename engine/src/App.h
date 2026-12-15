#pragma once

#include <SDL3/SDL.h>
#include <SDL3_ttf/SDL_ttf.h>
#include "./config.h"
#include "./reading/JsonManager.h"
#include "./Playback.h"
#include "./FrameRenderer.h"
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
