#pragma once

#include <string>
#include <variant>
#include <vector>
#include <nlohmann/json.hpp>

using json = nlohmann::ordered_json;

struct Initialization {
  std::string type;
  std::string name;
  json value;
  int size;
};

struct Declaration {
  std::string type;
  std::string name;
  int size;
};

using Phases = std::variant<Initialization, Declaration>;

struct Frame {
  std::string frameKey;
  std::vector<Phases> phases;
};
