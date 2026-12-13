#include "App.h"

App::App() : m_window{nullptr}, m_renderer{nullptr}, running{true} {}

App::~App() { destroy(); }

void App::init() {

  if (!SDL_Init(SDL_INIT_VIDEO)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize SDL %s", SDL_GetError());
    running = false;
    return;
  }

  m_window = SDL_CreateWindow("Engine", config::m_width, config::m_height, SDL_WINDOW_RESIZABLE);

  if (!m_window) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create window %s", SDL_GetError());
    running = false;
    return;
  }

  m_renderer = SDL_CreateRenderer(m_window, NULL);

  if (!m_renderer) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create renderer %s", SDL_GetError());
    running = false;
    return;
  }

  if (!SDL_SetRenderVSync(m_renderer, 1)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to set vsync %s", SDL_GetError());
    running = false;
    return;
  }

  if (!jsonManager.loadJson()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load json file %s", SDL_GetError());
    running = false;
    return;
  }

  playing = true;
  frameTimer = 0.0;

}

void App::handleEvents() {
  SDL_Event event;
  while (SDL_PollEvent(&event)) {
    if (event.type == SDL_EVENT_QUIT)
      running = false;

    if (event.type == SDL_EVENT_KEY_DOWN) {
      if (event.key.key == SDLK_ESCAPE)
        running = false;

      SDL_Log("Key Press %s", SDL_GetKeyName(event.key.key));
    }
  }
}

void App::render() {
  SDL_SetRenderDrawColor(m_renderer, 30, 30, 30, SDL_ALPHA_OPAQUE);
  SDL_RenderClear(m_renderer);

  const auto& steps = jsonManager.getSteps();
  if (!steps.empty())
    drawFrame(steps[std::min(currentFrame, steps.size() - 1)]);

  SDL_RenderPresent(m_renderer);
}

void App::update(double FIXED_DT) {
  if (!playing) return;

  const auto& steps = jsonManager.getSteps();
  if (steps.empty()) return;

  frameTimer += FIXED_DT;
  if (frameTimer >= FRAME_SECONDS) {
    frameTimer = 0.0;
    if (currentFrame + 1 < steps.size())
      ++currentFrame;
    else 
      playing = false;
  }
}

void App::drawFrame(const Frame& frame) {
  for (const Phases& phase : frame.phases) {
    if (const auto* init = std::get_if<Initialization>(&phase)) {
      square.resize(init->size);
      square.createSquares(m_renderer, 100, 100, 100, 100, 10);
    }
    else if (const auto* decl = std::get_if<Declaration>(&phase)) {
      square.resize(decl->size);
      square.createSquares(m_renderer, 100, 200, 100, 100, 10);
    }
  }
}

void App::destroy() {
  if (m_window) {
    SDL_DestroyWindow(m_window);
    m_window = nullptr;
  }

  if (m_renderer) {
    SDL_DestroyRenderer(m_renderer);
    m_renderer = nullptr;
  }

  SDL_Quit();
}
