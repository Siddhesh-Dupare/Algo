#include "./src/App.h"

#include <SDL3/SDL.h>

int main(int /*argc*/, char* /*argv*/[]) {
  App app;
  app.init();
  if (!app.isRunning()) return 1;

  constexpr double FIXED_DT = 1.0 / 60.0;
  double accumulator = 0.0;
  Uint64 last = SDL_GetTicks();

  while (app.isRunning()) {
    const Uint64 now = SDL_GetTicks();
    double frameSeconds = static_cast<double>(now - last) / 1000.0;
    last = now;

    // Cap catch-up work so a stall can't spiral the accumulator.
    if (frameSeconds > 0.25) frameSeconds = 0.25;
    accumulator += frameSeconds;

    app.handleEvents();

    while (accumulator >= FIXED_DT) {
      app.update(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    app.render();
  }

  return 0;
}
