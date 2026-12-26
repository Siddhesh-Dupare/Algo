#include "Square.h"

void Square::create(SDL_Renderer* m_renderer, double x, double y, double width, double height) {
  SDL_SetRenderDrawColor(m_renderer, 255.0f, 0x00, 0x00, 0x00);

  m_rect = { x, y, width, height };

  SDL_RenderFillRect(m_renderer, &m_rect);
}
