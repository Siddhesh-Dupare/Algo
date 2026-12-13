
#include "./src/App.h"

int main(int argc, char* argv[]) {

  App app;
  app.init();

  constexpr double FIXED_DT = 1.0 / 60.0;
  double accumulator = 0.0;
  Uint64 last = SDL_GetTicks();

  while (app.isRunning()) {
    Uint64 now = SDL_GetTicks();
    double timeFrame = (now - last) / 1000.0;
    last = now;
    accumulator += timeFrame;

    app.handleEvents();

  // Event timer 
  while (accumulator >= FIXED_DT) {
    app.update(FIXED_DT);
    accumulator -= FIXED_DT;
  }

    app.render();
  }

  return 0;
}
