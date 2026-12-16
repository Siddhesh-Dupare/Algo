#pragma once

#include <cstddef>
#include <optional>
#include <string>
#include <variant>
#include <vector>
#include <nlohmann/json.hpp>

using json = nlohmann::ordered_json;

// Where/how to draw a phase. `objectType` is "square" (one box) or
// "row" (size boxes side by side starting at x).
struct RenderInfo {
  float x = 0;
  float y = 0;
  std::string objectType = "square";
  float boxWidth = 100;
  float boxHeight = 100;
  std::size_t gap = 10;

  // Row highlighting / pointer (comparison frames).
  std::optional<int> highlightIndex;
  std::string highlightColor; // "" = default highlight color
  std::optional<float> pointerX;
  std::optional<float> pointerY;
};

// How to animate into (enter) and out of (exit) this frame.
struct Transition {
  std::string enter = "fadeIn";
  std::string exit = "stay";
  int durationMs = 500;
};

struct Initialization {
  std::string type;
  std::string name;
  json value;
  int size = 0;
  RenderInfo renderInfo;
  Transition transition;
};

struct Declaration {
  std::string type;
  std::string name;
  int size = 0;
  RenderInfo renderInfo;
  Transition transition;
};

// arr[i] == target ?  (result tells whether it matched)
struct Comparison {
  std::string type;
  std::string name; // e.g. "arr[i]"
  json value;
  int index = 0;
  json target;
  bool result = false;
  std::string message;
  RenderInfo renderInfo;
  Transition transition;
};

// i++ / index changes.
struct Update {
  std::string type;
  std::string name;
  json value;
  int indexChange = 0;
  RenderInfo renderInfo;
  Transition transition;
};

// Final outcome (found / not found).
struct Result {
  std::string type;
  std::string name;
  json value;
  std::optional<int> index;
  std::string message;
  RenderInfo renderInfo;
  Transition transition;
};

// Any phase the AI generator invents that we don't know yet.
// Kept (not dropped) so playback order stays correct; renders as nothing.
struct UnknownPhase {
  std::string phaseKey;
  json data;
  RenderInfo renderInfo;
  Transition transition;
};

using Phases = std::variant<Initialization, Declaration, Comparison, Update, Result, UnknownPhase>;

struct Frame {
  std::string frameKey;
  std::vector<Phases> phases;
};
