#include "Text.h"

Text::Text(TTF_TextEngine* engine, const std::string& content, SDL_Color color) {
  const char* basePath = SDL_GetBasePath();

  if (!basePath) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load base path %s SDL_Error %s", basePath, SDL_GetError());
    return;
  }

  std::filesystem::path fullPath = std::filesystem::path(basePath) / "assets" / "font" / "Google_Sans_Regular.ttf";

  TTF_Font* font = TTF_OpenFont(fullPath.string().c_str(), 24.0f);
  if (!font) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Could not load font %s : %s", fullPath.string().c_str(), SDL_GetError());
    return;
  }

  m_text = TTF_CreateText(engine, font, content.c_str(), 0);
  if (!m_text) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Could not create text %s", SDL_GetError());
    return;
  }

  TTF_SetTextColor(m_text, color.r, color.g, color.b, color.a);
}

void Text::setString(const std::string& content) {
  if (m_text)
    TTF_SetTextString(m_text, content.c_str(), 0);
}

void Text::setColor(Uint8 r, Uint8 g, Uint8 b, Uint8 a) {
  if (m_text)
    TTF_SetTextColor(m_text, r, g, b, a);
}

bool Text::setWrapWidth(int width) {
  return m_text && TTF_SetTextWrapWidth(m_text, width);
}

void Text::draw(float x, float y) const {
  if (m_text)
    TTF_DrawRendererText(m_text, x, y);
}

void Text::getSize(int* w, int* h) const {
  if (m_text)
    TTF_GetTextSize(m_text, w, h);
}
