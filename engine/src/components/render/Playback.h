#pragma once

#include "../schema/Schema.h"
#include <vector>
#include <memory>

class Playback {
public:
  explicit Playback(const std::vector<Frame>& steps) : steps_(&steps) {}

  // Frames from the first up to and including the current one — the full
  // "stack" the renderer keeps on screen (newest last).

  void restart();
  void next();
  void previous();

  const std::vector<Frame>& steps() const { return *steps_; }

  void play() { playing_ = true; }
  void pause() { playing_ = false; }
  void toggle() { playing_ = !playing_; }
  bool isPlaying() const { return playing_; }

  const Frame* current() const;

  // Previous frame's outgoing transition name ("" on the first frame),
  // and the current frame's frame index.
  std::string previousExitTransition() const;
  std::size_t currentIndex() const { return current_; }

  // Milliseconds the current frame has been displayed (for animations).
  long long frameElapsedMs() const {
    return static_cast<long long>(frameTimer_ * 1000.0);
  }

  void update(double FIXED_DT);

private:
  const std::vector<Frame>* steps_;
  bool playing_ = false;
  std::size_t current_ = 0;
  double frameTimer_ = 0.0;
  static constexpr double FRAME_SECONDS = 1.5;
};
