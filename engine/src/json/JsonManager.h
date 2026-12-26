#pragma once

#include <vector>
#include "./schema/Schema.h"

class JsonManager {
public:
  bool loadJson();
  const std::vector<TraceFrame>& frames() const { return frames_; }

private:
  std::vector<TraceFrame> frames_;
  bool loaded_ = false;
};
