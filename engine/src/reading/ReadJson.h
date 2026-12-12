#pragma once

#include <fstream>
#include <nlohmann/json.hpp>
#include <iostream>
#include <string_view>
#include <string>
#include <vector>

using json = nlohmann::json;

class ReadJson {
private:
#ifdef CONFIG_PATH 
  static constexpr std::string_view configPath = CONFIG_PATH;
#else 
  static constexpr std::string_view configPath = "src/reading/config.json";
#endif

  std::vector<json> steps_;

public:
  void readJson();

  std::string_view getJsonPath() const { return configPath; }
  const std::vector<json> getSteps() const { return steps_; }
};
