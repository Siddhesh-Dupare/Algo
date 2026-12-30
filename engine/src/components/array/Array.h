#pragma once 
#include <SDL3/SDL.h>
#include "../../shapes/square/Square.h"
#include "../../json/schema/Schema.h"
#include "../text/Text.h"
#include <cstddef>
#include <vector>

class Array {
public:
  void create(SDL_Renderer* m_renderer, TTF_TextEngine* engine,
              const TraceVariable& variable,
              const TraceHighlight& highlight, std::size_t row,
              std::size_t totalRows);
private:
  Square squares;
  Square squareLabel;
  std::vector<std::vector<Text>> labels;
};
