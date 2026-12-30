#pragma once 
#include <SDL3/SDL.h>
#include "../../shapes/square/Square.h"
#include "../../json/schema/Schema.h"
#include "../text/Text.h"
#include <vector>

class Array {
public:
  void create(SDL_Renderer* m_renderer, TTF_TextEngine* engine,
              const TraceVariable& variable);
private:
  Square squares;
  Square squareLabel;
  std::vector<Text> labels;
};
