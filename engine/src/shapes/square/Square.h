#pragma once 
#include <SDL3/SDL.h>

class Square {
public: 
  void create(SDL_Renderer* m_renderer, double x, double y, double width, double height);
private:
  SDL_FRect m_rect;
};
