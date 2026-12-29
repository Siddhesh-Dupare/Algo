#include "Square.h"

void Square::create(SDL_Renderer* m_renderer, float x, float y, float width, float height) {
  SDL_SetRenderDrawColor(m_renderer, 255.0f, 0x00, 0x00, 0x00);

  m_rect = { x, y, width, height };

  SDL_RenderFillRect(m_renderer, &m_rect);
}
