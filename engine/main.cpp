
#include "./src/App.h"

#include "./src/reading/ReadJson.h"
#include <iostream>

int main(int argc, char* argv[]) {

  App app;

  app.init();

  while (app.isRunning()) {
    app.handleEvents();
    app.render();
  }

  return 0;
}
