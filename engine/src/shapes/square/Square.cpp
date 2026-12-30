#include "Square.h"

void Square::create(SDL_Renderer* m_renderer, float x, float y, float width, float height) {
  SDL_SetRenderDrawColor(m_renderer, m_background.r, m_background.g, m_background.b, m_background.a);
  m_rect = { x, y, width, height };

  SDL_RenderFillRect(m_renderer, &m_rect);
}

void Square::setBackgroundColor(SDL_Color color) {
  m_background = color;
}
