#pragma once

#include "../schema/Schema.h"
#include <vector>
#include <memory>

class Playback {
public:
  explicit Playback(const std::vector<Frame>& steps) : steps_(&steps) {}

  void restart();
  void next();
  void previous();

  void play() { playing_ = true; }
  void pause() { playing_ = false; }
  void toggle() { playing_ = !playing_; }
  bool isPlaying() const { return playing_; }

  const Frame* current() const;

  void update(double FIXED_DT);

private:
  const std::vector<Frame>* steps_;
  bool playing_ = false;
  std::size_t current_ = 0;
  double frameTimer_ = 0.0;
  static constexpr double FRAME_SECONDS = 1.5;
};
