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

struct TraceHighlight {
  std::string iterable;
  int index = -1;
  std::vector<std::string> variables;
};

struct TraceFrame {
  int step = 0;
  int line = 0;
  std::string functionName;
  std::string description;
  std::vector<TraceVariable> locals;
  TraceHighlight highlight;
};
