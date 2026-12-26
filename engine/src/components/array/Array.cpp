#include "Array.h"

void Array::create(SDL_Renderer* m_renderer, double end) {
  for (double start = 0; start < end; start++) {
    double x = 100.0f + start * (100.0f + 20.0f);
    double y = 0.0f;
    double width = 100.0f;
    double height = 100.0f;

    squares.create(m_renderer, x, y, width, height);
  }
}
