#include "JsonManager.h"

#include <algorithm> // std::sort
#include <fstream>
#include <utility>   // std::move

namespace {

// "value" may be a real JSON value or a JSON-encoded string ("[1, 2, 3]").
json parseValue(const json& phase) {
  json raw = phase.value("value", json());
  if (raw.is_string()) {
    try {
      return json::parse(raw.get<std::string>());
    } catch (...) {
      return raw; // plain string such as "Siddhesh"
    }
  }
  return raw;
}

RenderInfo parseRenderInfo(const json& phase) {
  RenderInfo info;
  const json ri = phase.value("renderInfo", json::object());
  if (!ri.is_object()) return info;

  info.x = ri.value("x", 0.0f);
  info.y = ri.value("y", 0.0f);
  info.objectType = ri.value("objectType", std::string("square"));
  info.boxWidth = ri.value("boxWidth", 100.0f);
  info.boxHeight = ri.value("boxHeight", 100.0f);
  info.gap = ri.value("gap", std::size_t{10});
  info.highlightColor = ri.value("highlightColor", std::string(""));

  if (ri.contains("highlightIndex") && !ri.at("highlightIndex").is_null())
    info.highlightIndex = ri.value("highlightIndex", 0);
  if (ri.contains("pointerX") && !ri.at("pointerX").is_null())
    info.pointerX = ri.value("pointerX", 0.0f);
  if (ri.contains("pointerY") && !ri.at("pointerY").is_null())
    info.pointerY = ri.value("pointerY", 0.0f);

  return info;
}

Transition parseTransition(const json& phase) {
  Transition transition;
  const json tr = phase.value("transition", json::object());
  if (!tr.is_object()) return transition;

  transition.enter = tr.value("enter", transition.enter);
  transition.exit = tr.value("exit", transition.exit);
  transition.durationMs = tr.value("durationMs", transition.durationMs);
  return transition;
}

} // namespace

bool JsonManager::loadJson() {
  std::ifstream file{std::string(configPath)};

  if (!file.is_open()) {
    std::cerr << "Failed to open the json file: " << configPath << std::endl;
    return false;
  }

  try {
    return parseJson(json::parse(file));
  } catch (const json::parse_error& error) {
    std::cerr << "JSON Parse error: " << error.what() << std::endl;
  } catch (const json::exception& error) {
    std::cerr << "JSON error: " << error.what() << std::endl;
  }

  return false;
}

bool JsonManager::loadJsonFromString(std::string_view contents) {
  try {
    return parseJson(json::parse(contents));
  } catch (const json::parse_error& error) {
    std::cerr << "JSON Parse error: " << error.what() << std::endl;
  } catch (const json::exception& error) {
    std::cerr << "JSON error: " << error.what() << std::endl;
  }

  return false;
}

bool JsonManager::parseJson(const json& data) {
  if (!data.is_object()) {
    std::cerr << "Animation JSON must be an object" << std::endl;
    return false;
  }

  std::vector<Frame> parsedSteps;
  std::vector<std::string> keys;
  for (const auto& [key, value] : data.items()) {
    if (key.starts_with("frame_")) keys.push_back(key);
  }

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
      const RenderInfo renderInfo = parseRenderInfo(phase);
      const Transition transition = parseTransition(phase);

      if (phaseKey == "initialization") {
        Initialization init;
        init.type = phase.value("type", "");
        init.name = phase.value("name", "");
        init.value = parseValue(phase);
        init.size = phase.value("size", 0);
        init.renderInfo = renderInfo;
        init.transition = transition;
        frame.phases.push_back(init);
      } else if (phaseKey == "declaration") {
        Declaration decl;
        decl.type = phase.value("type", "");
        decl.name = phase.value("name", "");
        decl.size = phase.value("size", 0);
        decl.renderInfo = renderInfo;
        decl.transition = transition;
        frame.phases.push_back(decl);
      } else if (phaseKey == "comparison") {
        Comparison cmp;
        cmp.type = phase.value("type", "");
        cmp.name = phase.value("name", "");
        cmp.value = parseValue(phase);
        cmp.index = phase.value("index", 0);
        cmp.target = phase.value("target", json());
        cmp.result = phase.value("result", false);
        cmp.message = phase.value("message", "");
        cmp.renderInfo = renderInfo;
        cmp.transition = transition;
        frame.phases.push_back(cmp);
      } else if (phaseKey == "update") {
        Update upd;
        upd.type = phase.value("type", "");
        upd.name = phase.value("name", "");
        upd.value = parseValue(phase);
        upd.indexChange = phase.value("indexChange", 0);
        upd.renderInfo = renderInfo;
        upd.transition = transition;
        frame.phases.push_back(upd);
      } else if (phaseKey == "result") {
        Result res;
        res.type = phase.value("type", "");
        res.name = phase.value("name", "");
        res.value = parseValue(phase);
        if (phase.contains("index") && !phase.at("index").is_null())
          res.index = phase.value("index", 0);
        res.message = phase.value("message", "");
        res.renderInfo = renderInfo;
        res.transition = transition;
        frame.phases.push_back(res);
      } else {
        UnknownPhase unknown;
        unknown.phaseKey = phaseKey;
        unknown.data = phase;
        unknown.renderInfo = renderInfo;
        unknown.transition = transition;
        frame.phases.push_back(unknown);
      }
    }

    if (frame.phases.empty()) {
      std::cerr << "Animation frame has no phases: " << frameKey << std::endl;
      return false;
    }

    parsedSteps.push_back(std::move(frame));
  }

  if (parsedSteps.empty()) {
    std::cerr << "Animation JSON contains no frames" << std::endl;
    return false;
  }

  steps_ = std::move(parsedSteps);
  return true;
}
