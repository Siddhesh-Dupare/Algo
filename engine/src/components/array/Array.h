#pragma once 
#include <SDL3/SDL.h>
#include "../../shapes/square/Square.h"

class Array {
public:
  void create(SDL_Renderer* m_renderer, double end);
private:
  Square squares;
};
