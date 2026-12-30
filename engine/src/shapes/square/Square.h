#pragma once 
#include <SDL3/SDL.h>

class Square {
public: 
  void create(SDL_Renderer* m_renderer, float x, float y, float width, float height);
  void setBackgroundColor(SDL_Color color);
private:
  SDL_FRect m_rect;
  SDL_Color m_background { 255, 0, 0, 255 };
};
