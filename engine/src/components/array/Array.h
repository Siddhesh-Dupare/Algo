#pragma once 
#include <SDL3/SDL.h>
#include "../../shapes/square/Square.h"
#include "../../json/schema/Schema.h"

class Array {
public:
  void create(SDL_Renderer* m_renderer, const VarValue values);
private:
  Square squares;
};
