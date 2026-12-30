#pragma once 
#include <SDL3_ttf/SDL_ttf.h>
#include <string>
#include <utility>
#include <filesystem>

class Text {
public:
  Text() = default;

  Text(TTF_TextEngine* engine, const std::string& content, SDL_Color color = {255, 255, 255, 255} );
  
  ~Text() {
    destroy();
  }

  Text(const Text&) = delete;
  Text& operator=(const Text&) = delete;

  Text(Text&& other) noexcept : m_text(std::exchange(other.m_text, nullptr)) {}
  Text& operator=(Text&& other) noexcept {
    if (this != &other) {
      destroy();
      m_text = std::exchange(other.m_text, nullptr);
    }

    return *this;
  }

  void loadFont();
  void setString(const std::string& content);
  void setColor(Uint8 r, Uint8 g, Uint8 b, Uint8 a = 255);
  bool setWrapWidth(int width);
  void draw(float x, float y) const;
  void getSize(int* w, int* h) const;

private:
  TTF_Text* m_text = nullptr;

  void destroy() {
    if (m_text) {
      TTF_DestroyText(m_text);
      m_text = nullptr;
    }
  }
};
