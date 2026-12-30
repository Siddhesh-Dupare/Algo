#include "JsonManager.h"

#include <SDL3/SDL.h>

#include <fstream>
#include <string>
#include <utility>

using json = nlohmann::ordered_json;

namespace {

bool readIntegerField(const json& object, const char* field, int& value, std::size_t frameIndex) {
  const auto it = object.find(field);
  if (it == object.end()) {
    return true;
  }

  if (!it->is_number_integer()) {
    SDL_LogError(
        SDL_LOG_CATEGORY_ERROR,
        "Invalid trace frame %zu: '%s' must be an integer",
        frameIndex, field);
    return false;
  }

  try {
    value = it->get<int>();
  } catch (const json::exception& error) {
    SDL_LogError(
        SDL_LOG_CATEGORY_ERROR,
        "Invalid trace frame %zu: cannot read '%s': %s",
        frameIndex, field, error.what());
    return false;
  }
  return true;
}

bool readStringField(const json& object, const char* field, std::string& value,
                     std::size_t frameIndex) {
  const auto it = object.find(field);
  if (it == object.end()) {
    return true;
  }

  if (!it->is_string()) {
    SDL_LogError(
        SDL_LOG_CATEGORY_ERROR,
        "Invalid trace frame %zu: '%s' must be a string",
        frameIndex, field);
    return false;
  }

  value = it->get<std::string>();
  return true;
}

}  // namespace

bool JsonManager::loadJson() {
  loaded_ = false;
  frames_.clear();

  const char* basePath = SDL_GetBasePath();
  if (!basePath) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Failed to get application base path: %s", SDL_GetError());
    return false;
  }

  const std::string fullPath = std::string(basePath) + "trace.json";
  std::ifstream file(fullPath);
  if (!file.is_open()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to open trace file: %s",
                 fullPath.c_str());
    return false;
  }

  json rawData;
  try {
    file >> rawData;
  } catch (const json::exception& error) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR, "Failed to parse trace file '%s': %s",
                 fullPath.c_str(), error.what());
    return false;
  }

  if (!rawData.is_array()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace file '%s': expected a JSON array of frames",
                 fullPath.c_str());
    return false;
  }

  std::vector<TraceFrame> parsedFrames;
  parsedFrames.reserve(rawData.size());

  for (std::size_t frameIndex = 0; frameIndex < rawData.size(); ++frameIndex) {
    const json& item = rawData[frameIndex];
    if (!item.is_object()) {
      SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                   "Invalid trace frame %zu: expected a JSON object",
                   frameIndex);
      return false;
    }

    TraceFrame traceFrame;
    if (!readIntegerField(item, "step", traceFrame.step, frameIndex) ||
        !readIntegerField(item, "line", traceFrame.line, frameIndex) ||
        !readStringField(item, "function", traceFrame.functionName,
                         frameIndex)) {
      return false;
    }

    const auto localsIt = item.find("locals");
    if (localsIt != item.end()) {
      if (!localsIt->is_object()) {
        SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                     "Invalid trace frame %zu: 'locals' must be an object",
                     frameIndex);
        return false;
      }

      for (auto variableIt = localsIt->begin(); variableIt != localsIt->end();
           ++variableIt) {
        if (!variableIt.value().is_object()) {
          SDL_LogError(
              SDL_LOG_CATEGORY_ERROR,
              "Invalid trace frame %zu: local '%s' must be an object",
              frameIndex, variableIt.key().c_str());
          return false;
        }

        const json& variableObject = variableIt.value();
        const auto typeIt = variableObject.find("type");
        const auto dataTypeIt = variableObject.find("data-type");
        const auto valueIt = variableObject.find("value");
        if (typeIt == variableObject.end() || !typeIt->is_string() ||
            valueIt == variableObject.end()) {
          SDL_LogError(
              SDL_LOG_CATEGORY_ERROR,
              "Invalid trace frame %zu: local '%s' needs string 'type' and "
              "'value' fields",
              frameIndex, variableIt.key().c_str());
          return false;
        }

        TraceVariable variable;
        variable.name = variableIt.key();
        variable.type = typeIt->get<std::string>();
        if (dataTypeIt != variableObject.end()) {
          if (!dataTypeIt->is_string()) {
            SDL_LogError(
                SDL_LOG_CATEGORY_ERROR,
                "Invalid trace frame %zu: local '%s' has non-string "
                "'data-type'",
                frameIndex, variableIt.key().c_str());
            return false;
          }
          variable.dataType = dataTypeIt->get<std::string>();
        }
        variable.value = *valueIt;
        traceFrame.locals.push_back(std::move(variable));
      }
    }

    parsedFrames.push_back(std::move(traceFrame));
  }

  frames_ = std::move(parsedFrames);
  loaded_ = true;
  return loaded_;
}
