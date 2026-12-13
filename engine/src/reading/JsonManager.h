#pragma once

#include <fstream>
#include <nlohmann/json.hpp>
#include <iostream>
#include <string_view>
#include <string>
#include <vector>
#include "../schema/Schema.h"

using json = nlohmann::ordered_json;

class JsonManager {
private:
#ifdef CONFIG_PATH 
  static constexpr std::string_view configPath = CONFIG_PATH;
#else 
  static constexpr std::string_view configPath = "src/reading/config.json";
#endif

  std::ifstream file;

  std::vector<Frame> steps_;

public:
  bool loadJson();
  void readJson();

  std::string_view getJsonPath() const { return configPath; }
  const std::vector<Frame>& getSteps() const { return steps_; }
};
