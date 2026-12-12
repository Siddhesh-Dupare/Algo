
#include "./src/App.h"

int main(int argc, char* argv[]) {

  App app;

  app.init();

  while (app.isRunning()) {
    app.handleEvents();
    app.render();
  }

  return 0;
}
