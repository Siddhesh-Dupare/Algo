#include "Playback.h"

#include <algorithm> // std::min

void Playback::restart() {
  playing_ = true;
  current_ = 0;
  frameTimer_ = 0.0;
}

void Playback::next() {
  if (current_ + 1 < steps_->size())
    ++current_;
}

void Playback::previous() {
  if (current_ > 0)
    --current_;
}

std::string Playback::previousExitTransition() const {
  if (!steps_ || current_ == 0 || steps_->empty()) return "";
  const Frame& prev = (*steps_)[std::min(current_ - 1, steps_->size() - 1)];
  if (prev.phases.empty()) return "";
  return std::visit([](const auto& p) { return p.transition.exit; }, prev.phases.back());
}

const Frame* Playback::current() const {
  return (steps_ && !steps_->empty())
    ? &(*steps_)[std::min(current_, steps_->size() - 1)]
    : nullptr;
}

void Playback::update(double FIXED_DT) {
  if (!playing_ || !current()) return;

  frameTimer_ += FIXED_DT;

  if (frameTimer_ >= FRAME_SECONDS) {
    frameTimer_ = 0.0;
    
    if (current_ + 1 < steps_->size())
      ++current_;
    else 
      playing_ = false;
  }
}
