#include "ReadJson.h"

void ReadJson::readJson() {

  std::ifstream file { std::string(configPath) };

  if (!file.is_open()) {
    std::cerr << "Failed to open the json file: " << configPath << std::endl;
    return;
  }

  try {
    json data = json::parse(file);

    std::cout << data.dump() << std::endl;
  } catch (const json::parse_error& error) {
    std::cerr << "JSON Parse error: " << error.what() << std::endl;
  }
}
