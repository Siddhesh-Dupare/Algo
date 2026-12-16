#include "App.h"

#include "./components/render/FrameRenderer.h"
#include "./config.h"

#include <SDL3_ttf/SDL_ttf.h>
#include <iostream>

App::App() = default;

App::~App() {
  destroy();
}

void App::init() {
  if (!SDL_Init(SDL_INIT_VIDEO)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize SDL: %s", SDL_GetError());
    running_ = false;
    return;
  }

  if (!TTF_Init()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize SDL_ttf: %s", SDL_GetError());
    running_ = false;
    return;
  }

  window_ = SDL_CreateWindow("Engine", config::m_width, config::m_height,
                             SDL_WINDOW_RESIZABLE);
  if (!window_) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create window: %s", SDL_GetError());
    running_ = false;
    return;
  }

  renderer_ = SDL_CreateRenderer(window_, nullptr);
  if (!renderer_) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create renderer: %s", SDL_GetError());
    running_ = false;
    return;
  }

  SDL_SetRenderVSync(renderer_, 1);

#ifndef __EMSCRIPTEN__
  if (!jsonManager_.loadJson()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load JSON (see log above)");
    running_ = false;
    return;
  }

  if (jsonManager_.getSteps().empty()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "No frames found in %s", jsonManager_.getJsonPath().data());
    running_ = false;
    return;
  }

  playback_ = std::make_unique<Playback>(jsonManager_.getSteps());
  playback_->play();
#endif
  frameRenderer_ = std::make_unique<FrameRenderer>(renderer_);
}

bool App::loadAnimationJson(std::string_view contents) {
  if (!jsonManager_.loadJsonFromString(contents)) return false;
  if (jsonManager_.getSteps().empty()) return false;

  playback_ = std::make_unique<Playback>(jsonManager_.getSteps());
  playback_->play();
  if (frameRenderer_) frameRenderer_->resetPan();
  return true;
}

void App::handleEvents() {
  SDL_Event event;
  while (SDL_PollEvent(&event)) {
    switch (event.type) {
      case SDL_EVENT_QUIT:
        running_ = false;
        break;

      case SDL_EVENT_MOUSE_BUTTON_DOWN:
        // Dragging anywhere pans the stacked content (left or middle mouse).
        if ((event.button.button == SDL_BUTTON_LEFT ||
             event.button.button == SDL_BUTTON_MIDDLE) && frameRenderer_)
          dragging_ = true;
        break;

      case SDL_EVENT_MOUSE_BUTTON_UP:
        if (event.button.button == SDL_BUTTON_LEFT ||
            event.button.button == SDL_BUTTON_MIDDLE)
          dragging_ = false;
        break;

      case SDL_EVENT_MOUSE_MOTION:
        if (dragging_ && frameRenderer_)
          frameRenderer_->panBy(event.motion.xrel, event.motion.yrel);
        break;

      case SDL_EVENT_KEY_DOWN:
        if (event.key.key == SDLK_ESCAPE) {
          running_ = false;
        } else if (playback_) {
          if (event.key.key == SDLK_SPACE) {
            playback_->toggle();
          } else if (event.key.key == SDLK_RIGHT) {
            playback_->pause();
            playback_->next();
          } else if (event.key.key == SDLK_LEFT) {
            playback_->pause();
            playback_->previous();
          } else if (event.key.key == SDLK_R) {
            playback_->restart();
            if (frameRenderer_) frameRenderer_->resetPan();
          }
        }
        break;

      default:
        break;
    }
  }
}

void App::render() {
  SDL_SetRenderDrawColor(renderer_, 30, 30, 30, SDL_ALPHA_OPAQUE);
  SDL_RenderClear(renderer_);

  if (playback_ && frameRenderer_) {
    const auto& all = playback_->steps();
    const std::size_t n = std::min(playback_->currentIndex() + 1, all.size());
    std::vector<Frame> history(all.begin(), all.begin() + static_cast<std::ptrdiff_t>(n));
    int w = 0, h = 0;
    SDL_GetWindowSize(window_, &w, &h);
    const float windowWidth = w > 0 ? static_cast<float>(w) : 800.0f;
    const float windowHeight = h > 0 ? static_cast<float>(h) : 600.0f;
    frameRenderer_->drawHistory(history,
                                static_cast<double>(playback_->frameElapsedMs()) / 1000.0,
                                windowWidth,
                                windowHeight);
  }

  SDL_RenderPresent(renderer_);
}

void App::update(double fixedDt) {
  if (playback_) playback_->update(fixedDt);
}

void App::destroy() {
  frameRenderer_.reset(); // destroys Text (font) before the renderer
  playback_.reset();

  if (renderer_) {
    SDL_DestroyRenderer(renderer_);
    renderer_ = nullptr;
  }
  if (window_) {
    SDL_DestroyWindow(window_);
    window_ = nullptr;
  }

  TTF_Quit();
  SDL_Quit();
}
