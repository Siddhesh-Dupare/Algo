#pragma once 
#include <SDL3/SDL.h>

class Square {
public: 
  void create(SDL_Renderer* m_renderer, float x, float y, float width, float height);
private:
  SDL_FRect m_rect;
};
