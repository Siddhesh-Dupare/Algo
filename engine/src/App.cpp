#include "App.h"

#include <algorithm>

bool App::init() {
  if (!SDL_Init(SDL_INIT_VIDEO)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to init SDL SDL_Error: %s", SDL_GetError());
    return false;
  }

  m_window = SDL_CreateWindow("Engine", SCREEN_WIDTH, SCREEN_HEIGHT, SDL_WINDOW_RESIZABLE);
  if (!m_window) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create SDL window! SDL_Error: %s", SDL_GetError());
    return false;
  }

  m_renderer = SDL_CreateRenderer(m_window, NULL);
  if (!m_renderer) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create renderer! SDL_Error: %s", SDL_GetError());
    return false;
  }

  if (!jsonManager.loadJson()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load json! SDL_Error: %s", SDL_GetError());
    return false;
  }

  if (!TTF_Init()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to initialize true type fonts TTF_Error: %s", SDL_GetError());
    return false;
  }

  engine = TTF_CreateRendererTextEngine(m_renderer);
  if (!engine) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create text engine %s", SDL_GetError());
    return false;
  }

  const auto& frames = jsonManager.frames();
  if (!frames.empty()) {
    const std::string initialDescription =
        frames.front().description.empty() ? " " : frames.front().description;
    descriptionText = Text(engine, initialDescription);
  }

  return true;
}

void App::render() {
  SDL_SetRenderDrawColor(m_renderer, 0x00, 0x00, 0x00, 0x00);
  SDL_RenderClear(m_renderer);

  int outputWidth = 0;
  int outputHeight = 0;
  if (!SDL_GetCurrentRenderOutputSize(m_renderer, &outputWidth,
                                      &outputHeight)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Failed to get renderer output size: %s", SDL_GetError());
    SDL_RenderPresent(m_renderer);
    return;
  }

  const auto& frames = jsonManager.frames();
  if (frameIndex < frames.size()) {
    const TraceFrame& frame = frames[frameIndex];
    bool showDescription = !frame.description.empty();
    int descriptionWidth = 0;
    int descriptionHeight = 0;
    float descriptionY = static_cast<float>(outputHeight);
    float contentHeight = static_cast<float>(outputHeight);

    if (showDescription) {
      descriptionText.setString(frame.description);
      if (!descriptionText.setWrapWidth(std::max(outputWidth - 32, 1))) {
        SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                     "Failed to set description text wrapping: %s",
                     SDL_GetError());
        showDescription = false;
      } else {
        descriptionText.getSize(&descriptionWidth, &descriptionHeight);
        descriptionY =
            static_cast<float>(outputHeight - descriptionHeight - 12);
        contentHeight = std::max(descriptionY - 12.0f, 0.0f);
      }
    }

    std::size_t arrayCount = 0;
    for (const auto& local : frame.locals) {
      if (local.type == "array" && local.value.is_array())
        ++arrayCount;
    }

    std::size_t arrayPosition = 0;
    for (const auto& local : frame.locals) {
      if (local.type == "array" && local.value.is_array()) {
        array.create(m_renderer, engine, local, frame.highlight,
                     arrayPosition++, arrayCount, outputWidth, contentHeight);
      }
    }

    if (showDescription) {
      descriptionText.draw((outputWidth - descriptionWidth) / 2.0f,
                           descriptionY);
    }
  }

  SDL_RenderPresent(m_renderer);
}

void App::handleEvents() {
  SDL_Event event;
  while (SDL_PollEvent(&event)) {
    if (event.type == SDL_EVENT_QUIT)
      running = false;

    if (event.type == SDL_EVENT_KEY_DOWN) {
      if (event.key.key == SDLK_ESCAPE)
        running = false;
      else if (event.key.key == SDLK_RIGHT || event.key.key == SDLK_SPACE) {
        const auto& frames = jsonManager.frames();
        if (frameIndex + 1 < frames.size())
          ++frameIndex;
      } else if (event.key.key == SDLK_LEFT && frameIndex > 0) {
        --frameIndex;
      }

      SDL_Log("Key Press %s", SDL_GetKeyName(event.key.key));
    }
  }
}

void App::destroy() {
  if (m_renderer) {
    SDL_DestroyRenderer(m_renderer);
    m_renderer = nullptr;
  }

  if (m_window) {
    SDL_DestroyWindow(m_window);
    m_window = nullptr;
  }

  SDL_Quit();
}
