#pragma once
#include <SDL3/SDL.h>
#include "./json/JsonManager.h"
#include "./components/array/Array.h"
#include "./components/variable/Variable.h"
#include "./components/text/Text.h"
#include <vector>
#include <cstddef>
#include <SDL3_ttf/SDL_ttf.h>

constexpr int SCREEN_WIDTH = 640;
constexpr int SCREEN_HEIGHT = 480;

class App {
public:
 bool init();
 void handleEvents();
 void render();
 void destroy();

 bool isRunning() const { return running; }
private:
 bool running = true;

 SDL_Window* m_window = nullptr;
 SDL_Renderer* m_renderer = nullptr;

 JsonManager jsonManager;

 Array array;
 Variable variable;

 TTF_TextEngine* engine;
 std::size_t frameIndex = 0;
};
