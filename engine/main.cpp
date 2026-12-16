#include "./src/App.h"

#include <SDL3/SDL.h>

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#endif

namespace {

#ifdef __EMSCRIPTEN__
App* browserApp = nullptr;
#endif

struct FrameLoop {
  App* app;
  double accumulator = 0.0;
  Uint64 last = SDL_GetTicks();
};

void runFrame(FrameLoop& loop) {
  constexpr double fixedDt = 1.0 / 60.0;
  const Uint64 now = SDL_GetTicks();
  double frameSeconds = static_cast<double>(now - loop.last) / 1000.0;
  loop.last = now;

  if (frameSeconds > 0.25) frameSeconds = 0.25;
  loop.accumulator += frameSeconds;

  loop.app->handleEvents();

  while (loop.accumulator >= fixedDt) {
    loop.app->update(fixedDt);
    loop.accumulator -= fixedDt;
  }

  loop.app->render();
}

#ifdef __EMSCRIPTEN__
void runBrowserFrame(void* userData) {
  auto& loop = *static_cast<FrameLoop*>(userData);
  runFrame(loop);
  if (!loop.app->isRunning()) emscripten_cancel_main_loop();
}
#endif

} // namespace

#ifdef __EMSCRIPTEN__
extern "C" EMSCRIPTEN_KEEPALIVE int load_animation_json(const char* contents) {
  if (!browserApp || !contents) return 0;
  return browserApp->loadAnimationJson(contents) ? 1 : 0;
}
#endif

int main(int /*argc*/, char* /*argv*/[]) {
#ifdef __EMSCRIPTEN__
  static App app;
#else
  App app;
#endif
  app.init();
  if (!app.isRunning()) return 1;

#ifdef __EMSCRIPTEN__
  browserApp = &app;
  static FrameLoop loop{&app};
  EM_ASM({
    if (window.parent !== window) {
      window.parent.postMessage({ type: "engine-ready" }, window.location.origin);
    }
  });
  emscripten_set_main_loop_arg(runBrowserFrame, &loop, 0, 1);
#else
  FrameLoop loop{&app};
  while (app.isRunning()) {
    runFrame(loop);
  }

  return 0;
#endif
}
