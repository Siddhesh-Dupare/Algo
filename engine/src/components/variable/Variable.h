#pragma once

#include <SDL3/SDL.h>

#include "../../json/schema/Schema.h"
#include "../../shapes/square/Square.h"
#include "../text/Text.h"

#include <cstddef>
#include <vector>

class Variable {
public:
  void create(SDL_Renderer* renderer, TTF_TextEngine* engine,
              const TraceVariable& variable, std::size_t position);

private:
  Square box;
  std::vector<Text> labels;
};
