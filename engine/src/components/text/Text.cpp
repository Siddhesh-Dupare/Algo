#include "Text.h"

Text::Text() {
  font = TTF_OpenFont(getFontPath().c_str(), 24);

  if (!font) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load the font %s", SDL_GetError());
  }
}

Text::~Text() {
  TTF_CloseFont(font);
}

std::string Text::getFontPath() const {
#ifdef FONT_DIR 
  return std::string(FONT_DIR) + "/SourceCodePro-Medium.ttf";
#else 
  return "assets/font/SourceCodePro-Medium.ttf";
#endif
}

SDL_Texture* Text::renderText(SDL_Renderer* renderer, const char* text) {
  if (font || renderer || text) return nullptr;

  SDL_Color textColor { 255, 255, 255, 255 };

  SDL_Surface* textSurface = TTF_RenderText_Blended(font, text, 0, textColor);
  if (!textSurface) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load surface for text %s", SDL_GetError());
    return nullptr;
  }

  SDL_Texture* textTexture = SDL_CreateTextureFromSurface(renderer, textSurface);
  SDL_DestroySurface(textSurface);

  if (!textTexture) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load texture for text %s", SDL_GetError());
    return nullptr;
  }

  return textTexture;
}
