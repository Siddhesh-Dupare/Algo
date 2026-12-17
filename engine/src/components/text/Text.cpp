#include "Text.h"

#include <cmath>

Text::Text(const std::string& fontPath, int pointSize) {
  font = TTF_OpenFont(fontPath.c_str(), pointSize);
  if (!font) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Failed to load font '%s': %s",
                 fontPath.c_str(), SDL_GetError());
  }
}

Text::~Text() {
  if (font) TTF_CloseFont(font);
}

SDL_Texture* Text::renderText(SDL_Renderer* renderer,
                              const char* text,
                              const SDL_FRect& bounds,
                              std::size_t wrapLength) const {
  if (!font || !renderer || !text || !*text) return nullptr;

  const SDL_Color textColor{255, 255, 255, 255};

  // SDL3: TTF_RenderText_Blended(font, text, wrapLength, color)
  SDL_Surface* surface = TTF_RenderText_Blended(font, text, wrapLength, textColor);
  if (!surface) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to render text '%s': %s", text, SDL_GetError());
    return nullptr;
  }

  SDL_Texture* texture = SDL_CreateTextureFromSurface(renderer, surface);
  const float textW = static_cast<float>(surface->w);
  const float textH = static_cast<float>(surface->h);
  SDL_DestroySurface(surface);

  if (!texture) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to create text texture: %s", SDL_GetError());
    return nullptr;
  }

  // Center the text inside the bounds.
  SDL_FRect dst{
      bounds.x + std::floor((bounds.w - textW) * 0.5f),
      bounds.y + std::floor((bounds.h - textH) * 0.5f),
      textW, textH};

  SDL_RenderTexture(renderer, texture, nullptr, &dst);
  return texture; // caller destroys
}
