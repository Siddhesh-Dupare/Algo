#include "JsonManager.h"

#include <algorithm> // std::sort
#include <utility>   // std::move

bool JsonManager::loadJson() {
  file.open(std::string(configPath));

  if (!file.is_open()) {
    std::cerr << "Failed to open the json file: " << configPath << std::endl;
    return false;
  }

  try {
    json data = json::parse(file);

    steps_.clear();

    std::vector<std::string> keys;
    for (const auto& [key, value] : data.items())
      keys.push_back(key);

    // Playback order: frame_1, frame_2, ..., frame_10 (not alphabetical).
    auto frameNumber = [](const std::string& key) {
      const auto pos = key.rfind('_');
      if (pos == std::string::npos) return 0;
      try {
        return std::stoi(key.substr(pos + 1));
      } catch (...) {
        return 0;
      }
    };
    std::sort(keys.begin(), keys.end(),
              [&](const std::string& a, const std::string& b) {
                return frameNumber(a) < frameNumber(b);
              });

    for (const std::string& frameKey : keys) {
      Frame frame;
      frame.frameKey = frameKey;

      for (const auto& [phaseKey, phase] : data.at(frameKey).items()) {
        if (phaseKey == "initialization") {
          Initialization init;
          init.type = phase.value("type", "");
          init.name = phase.value("name", "");

          json raw = phase.value("value", json()); 
          init.value = raw.is_string() ? json::parse(raw.get<std::string>()) : raw;

          init.size = phase.value("size", 0);

          frame.phases.push_back(init);
        }
        else if (phaseKey == "declaration") {
          Declaration decl;
          decl.type = phase.value("type", "");
          decl.name = phase.value("name", "");
          decl.size = phase.value("size", 0);

          frame.phases.push_back(decl);
        }
      }

      steps_.push_back(std::move(frame));
    }

  } catch (const json::parse_error& error) {
    std::cerr << "JSON Parse error: " << error.what() << std::endl;
  } catch (const json::exception& error) {
    std::cerr << "JSON error: " << error.what() << std::endl;
  }

  return true;
}
