#pragma once

#include <nlohmann/json.hpp>

#include <string>
#include <vector>

using VarValue = nlohmann::ordered_json;

struct TraceVariable {
  std::string name;
  std::string type;
  std::string dataType;
  VarValue value;
};

struct TraceFrame {
  int step = 0;
  int line = 0;
  std::string functionName;
  std::vector<TraceVariable> locals;
};
