#pragma once

#include <SDL3/SDL.h>
#include <SDL3_ttf/SDL_ttf.h>
#include <cstddef>
#include <string>

class Text {
public:
  explicit Text(const std::string& fontPath, int pointSize = 24);
  ~Text();

  Text(const Text&) = delete;
  Text& operator=(const Text&) = delete;
  Text(Text&&) = delete;
  Text& operator=(Text&&) = delete;

  bool isLoaded() const { return font != nullptr; }

  // Renders `text` centered in `bounds` (caller owns the returned texture).
  // Returns nullptr on failure.
  SDL_Texture* renderText(SDL_Renderer* renderer, const char* text,
                           const SDL_FRect& bounds,
                           std::size_t wrapLength = 0) const;

private:
  TTF_Font* font{nullptr};
};
