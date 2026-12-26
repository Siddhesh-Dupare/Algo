#pragma once 
#include <nlohmann/json.hpp>
#include <string_view>
#include <fstream>
#include <SDL3/SDL.h>

using json = nlohmann::ordered_json;

class JsonManager {
public:
  bool loadJson();
  void showAll();
  
private:
  json traceData;
};
