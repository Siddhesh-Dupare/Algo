#include "JsonManager.h"

#include <SDL3/SDL.h>

#include <algorithm>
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

bool readLocal(const json& localObject, const std::string& name,
               TraceVariable& variable, std::size_t frameIndex) {
  if (!localObject.is_object()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace frame %zu: local '%s' must be an object",
                 frameIndex, name.c_str());
    return false;
  }

  const auto typeIt = localObject.find("type");
  const auto dataTypeIt = localObject.find("data-type");
  const auto valueIt = localObject.find("value");
  if (typeIt == localObject.end() || !typeIt->is_string() ||
      valueIt == localObject.end()) {
    SDL_LogError(
        SDL_LOG_CATEGORY_ERROR,
        "Invalid trace frame %zu: local '%s' needs string 'type' and "
        "'value' fields",
        frameIndex, name.c_str());
    return false;
  }

  if (dataTypeIt != localObject.end() && !dataTypeIt->is_string()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace frame %zu: local '%s' has non-string "
                 "'data-type'",
                 frameIndex, name.c_str());
    return false;
  }

  variable.name = name;
  variable.type = typeIt->get<std::string>();
  variable.dataType =
      dataTypeIt == localObject.end() ? "" : dataTypeIt->get<std::string>();
  variable.value = *valueIt;
  return true;
}

bool readLocalsSnapshot(const json& localsObject, std::size_t frameIndex,
                        std::vector<TraceVariable>& locals) {
  if (!localsObject.is_object()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace frame %zu: 'locals' must be an object",
                 frameIndex);
    return false;
  }

  std::vector<TraceVariable> snapshot;
  snapshot.reserve(localsObject.size());
  for (auto localIt = localsObject.begin(); localIt != localsObject.end();
       ++localIt) {
    TraceVariable variable;
    if (!readLocal(localIt.value(), localIt.key(), variable, frameIndex)) {
      return false;
    }
    snapshot.push_back(std::move(variable));
  }

  locals = std::move(snapshot);
  return true;
}

bool applyLocalChanges(const json& changesObject, const char* fieldName,
                       std::size_t frameIndex,
                       std::vector<TraceVariable>& locals) {
  if (!changesObject.is_object()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace frame %zu: '%s' must be an object",
                 frameIndex, fieldName);
    return false;
  }

  for (auto changeIt = changesObject.begin(); changeIt != changesObject.end();
       ++changeIt) {
    TraceVariable changedVariable;
    if (!readLocal(changeIt.value(), changeIt.key(), changedVariable,
                   frameIndex)) {
      return false;
    }

    const auto existing = std::find_if(
        locals.begin(), locals.end(),
        [&changedVariable](const TraceVariable& local) {
          return local.name == changedVariable.name;
        });
    if (existing == locals.end()) {
      locals.push_back(std::move(changedVariable));
    } else {
      *existing = std::move(changedVariable);
    }
  }

  return true;
}

bool readHighlight(const json& frameObject, std::size_t frameIndex,
                   TraceHighlight& highlight,
                   std::vector<TraceVariable>& locals) {
  const auto highlightIt = frameObject.find("highlight");
  if (highlightIt == frameObject.end()) {
    return true;
  }

  if (!highlightIt->is_object()) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Invalid trace frame %zu: 'highlight' must be an object",
                 frameIndex);
    return false;
  }

  if (!readStringField(*highlightIt, "iterable", highlight.iterable,
                       frameIndex)) {
    return false;
  }
  if (highlight.iterable.empty() &&
      !readStringField(*highlightIt, "collection", highlight.iterable,
                       frameIndex)) {
    return false;
  }

  const auto indexIt = highlightIt->find("index");
  if (indexIt != highlightIt->end()) {
    if (!readIntegerField(*highlightIt, "index", highlight.index,
                          frameIndex)) {
      return false;
    }
    if (highlight.index < 0) {
      SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                   "Invalid trace frame %zu: highlight 'index' must be "
                   "non-negative",
                   frameIndex);
      return false;
    }
  }

  const auto variablesIt = highlightIt->find("variables");
  if (variablesIt != highlightIt->end()) {
    if (!applyLocalChanges(variablesIt.value(), "highlight.variables",
                           frameIndex, locals)) {
      return false;
    }

    for (auto variableIt = variablesIt->begin();
         variableIt != variablesIt->end(); ++variableIt) {
      highlight.variables.push_back(variableIt.key());
    }
  } else {
    const auto variableIt = highlightIt->find("variable");
    if (variableIt != highlightIt->end()) {
      if (!variableIt->is_string()) {
        SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                     "Invalid trace frame %zu: highlight 'variable' must be "
                     "a string",
                     frameIndex);
        return false;
      }
      highlight.variables.push_back(variableIt->get<std::string>());
    }
  }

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
  std::vector<TraceVariable> currentLocals;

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
                         frameIndex) ||
        !readStringField(item, "description", traceFrame.description,
                         frameIndex)) {
      return false;
    }

    const auto localsIt = item.find("locals");
    const auto changesIt = item.find("changes");
    if (localsIt != item.end() && changesIt != item.end()) {
      SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                   "Invalid trace frame %zu: use either 'locals' or "
                   "'changes', not both",
                   frameIndex);
      return false;
    }

    if (localsIt != item.end()) {
      if (!readLocalsSnapshot(localsIt.value(), frameIndex, currentLocals)) {
        return false;
      }
    } else if (changesIt != item.end()) {
      if (!applyLocalChanges(changesIt.value(), "changes", frameIndex,
                             currentLocals)) {
        return false;
      }
    }

    if (!readHighlight(item, frameIndex, traceFrame.highlight,
                       currentLocals)) {
      return false;
    }

    traceFrame.locals = currentLocals;
    parsedFrames.push_back(std::move(traceFrame));
  }

  frames_ = std::move(parsedFrames);
  loaded_ = true;
  return loaded_;
}
