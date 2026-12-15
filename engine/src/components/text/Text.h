#pragma once

#include <SDL3/SDL.h>
#include <SDL3_ttf/SDL_ttf.h>
#include <string>

class Text {
public:
  explicit Text();
  ~Text();

  Text(const Text&) = delete;
  Text& operator=(Text&& other) = delete;

  std::string getFontPath() const;
  SDL_Texture* renderText(SDL_Renderer* renderer, const char* text);

private:
  TTF_Font* font {nullptr};
};
