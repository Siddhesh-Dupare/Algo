#include "Square.h"

bool Square::loadTexture(SDL_Renderer* renderer, const std::string& path) {
    if (texture) SDL_DestroyTexture(texture);

    texture = IMG_LoadTexture(renderer, path.c_str());
    if (!texture) {
      SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load the texture for square %s", SDL_GetError());
      return false;
    }

    return true;
}

void Square::createSquares(SDL_Renderer* m_renderer, float x, float y, float w, float h, std::size_t gap) {
    if (!texture) {
        SDL_SetRenderDrawColor(m_renderer, 255, 0, 0, SDL_ALPHA_OPAQUE);

        for (std::size_t i = 0; i < rects.size(); i++) {
          rects[i].x = x + (static_cast<float>(i) * (w + gap));
          rects[i].y = y;
          rects[i].w = w;
          rects[i].h = h;

          SDL_RenderFillRect(m_renderer, &rects[i]);
        }
        return;
    }

  // Draw textured rectangle
  for (std::size_t i = 0; i < rects.size(); i++) {
    rects[i].x = x + (static_cast<float>(i) * (w + gap));
    rects[i].y = y;
    rects[i].w = w;
    rects[i].h = h;

    SDL_RenderTexture(m_renderer, texture, nullptr, &rects[i]);
  }
}

Square::~Square() {
    if (texture)
        SDL_DestroyTexture(texture);
}
