#pragma once

#include <nlohmann/json.hpp>
#include <iostream>
#include <string>
#include <string_view>
#include <vector>
#include "../schema/Schema.h"

using json = nlohmann::ordered_json;

class JsonManager {
private:
#ifdef CONFIG_PATH
  static constexpr std::string_view configPath = CONFIG_PATH;
#else
  static constexpr std::string_view configPath = "src/components/json/config.json";
#endif

  std::vector<Frame> steps_;
  bool parseJson(const json& data);

public:
  bool loadJson();
  bool loadJsonFromString(std::string_view contents);

  std::string_view getJsonPath() const { return configPath; }
  const std::vector<Frame>& getSteps() const { return steps_; }
};
