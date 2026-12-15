#include "App.h"

#include "FrameRenderer.h"
#include "config.h"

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
  frameRenderer_ = std::make_unique<FrameRenderer>(renderer_);
}

void App::handleEvents() {
  SDL_Event event;
  while (SDL_PollEvent(&event)) {
    switch (event.type) {
      case SDL_EVENT_QUIT:
        running_ = false;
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
    if (const Frame* current = playback_->current()) {
      frameRenderer_->draw(*current);
    }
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
