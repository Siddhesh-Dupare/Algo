#include "ReadJson.h"

void ReadJson::readJson() {

  std::ifstream file { std::string(configPath) };

  if (!file.is_open()) {
    std::cerr << "Failed to open the json file: " << configPath << std::endl;
    return;
  }

  try {
    json data = json::parse(file);

    for (const auto& [key, value] : data.items()) {
      for (const auto& [phaseKey, phase] : data.at(key).items())
        steps_.push_back(phase);
    }

  } catch (const json::parse_error& error) {
    std::cerr << "JSON Parse error: " << error.what() << std::endl;
  }
}
