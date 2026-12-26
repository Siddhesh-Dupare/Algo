#include "JsonManager.h"

bool JsonManager::loadJson() {
  const char* basePath = SDL_GetBasePath();
  if (!basePath) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to load json SDL_Error: %s", SDL_GetError());
    return false;
  }

  std::string fullPath = std::string(basePath) + "trace.json";
  
  std::ifstream file(fullPath);
  if (!file.is_open()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to open json file SDL_Error: %s", fullPath.c_str());
    return false;
  }

  file >> traceData;

  return true;
}

void JsonManager::showAll() {
  SDL_Log("JSON Data: \n%s", traceData.dump(2).c_str());
}

