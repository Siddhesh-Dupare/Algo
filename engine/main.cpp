#include "./src/App.h"

int main(int argc, char* args[]) {

  App app;
  app.init();

  while (app.isRunning()) {
    app.handleEvents();
    app.render();
  }

  app.destroy();

  return 0;
}
