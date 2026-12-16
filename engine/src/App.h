#pragma once

#include <SDL3/SDL.h>
#include "./components/render/Playback.h"
#include "./components/json/JsonManager.h"

#include <memory>
#include <string_view>

class FrameRenderer;

class App {
public:
  App();
  ~App();

  App(const App&) = delete;
  App& operator=(const App&) = delete;

  bool isRunning() const { return running_; }

  void init();
  bool loadAnimationJson(std::string_view contents);
  void handleEvents();
  void render();
  void update(double fixedDt);

private:
  void destroy();

  SDL_Window* window_{nullptr};
  SDL_Renderer* renderer_{nullptr};
  bool running_{true};

  JsonManager jsonManager_;
  std::unique_ptr<Playback> playback_;
  std::unique_ptr<FrameRenderer> frameRenderer_;

  // Mouse-drag panning of the stack viewport. `dragging_` is true while a
  // drag button is held; motion deltas are forwarded to the renderer.
  bool dragging_{false};
};
