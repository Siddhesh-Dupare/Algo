#include "App.h"

App::App() : m_window{nullptr}, m_renderer{nullptr}, running{true} {}

App::~App() { destroy(); }

void App::init() {

  if (!SDL_Init(SDL_INIT_VIDEO)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize SDL %s", SDL_GetError());
    running = false;
    return;
  }

  if (!TTF_Init()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize TTF %s", SDL_GetError());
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

  square.loadTexture(m_renderer, std::string(ASSET_DIR) + "/images/Square.png");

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

  const auto& steps = jsonManager.getSteps();

  playback = std::make_unique<Playback>(steps);
  playback->play();
  frameRenderer = std::make_unique<FrameRenderer>(m_renderer);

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

  if (playback && frameRenderer) {
    const Frame* current = playback->current();
    if (current)
      frameRenderer->draw(*current);
  }

  SDL_RenderPresent(m_renderer);
}

void App::update(double FIXED_DT) {
  if (playback)
    playback->update(FIXED_DT);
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

  TTF_Quit();
  SDL_Quit();
}
