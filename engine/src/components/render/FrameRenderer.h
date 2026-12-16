#pragma once

#include <SDL3/SDL.h>
#include <string>
#include <vector>
#include "schema/Schema.h"
#include "components/text/Text.h"
#include "objects/square/Square.h"

class FrameRenderer {
public:
  explicit FrameRenderer(SDL_Renderer* renderer);
  ~FrameRenderer();

  FrameRenderer(const FrameRenderer&) = delete;
  FrameRenderer& operator=(const FrameRenderer&) = delete;

  // Draws the whole history stack: every frame up to and including the
  // current one stays on screen. Frames are laid out by the renderer, not
  // by the x/y authored in each phase's renderInfo: each frame is centred
  // horizontally in the window and sits in its own evenly spaced slot, and
  // the whole stack is centred vertically. So frames always appear dead
  // centre, one perfectly aligned above the next, regardless of their
  // box sizes or count. Boxes always render at their authored size: if
  // the stack is taller than the window it is bottom-anchored, so older
  // frames leave through the top instead of being squeezed to fit — drag
  // the viewport with the mouse (panBy) to scroll them back into view.
  // The newest frame (history.back()) animates in;
  // older frames glide from the previous stack's position to their new
  // slot as the stack re-centres. `frameSeconds` is how long the current
  // frame has been shown (drives all animations).
  void drawHistory(const std::vector<Frame>& history,
                   double frameSeconds,
                   float windowWidth,
                   float windowHeight);

  // Drag-to-pan viewport offset, in pixels. Added by mouse-drag handling
  // in App and clamped against the stack/window size by drawHistory, so
  // the content can never be dragged completely out of view (and cannot
  // be panned at all while it fits inside the window). resetPan()
  // returns to the default centred / bottom-anchored position.
  void panBy(float dx, float dy) { panX_ += dx; panY_ += dy; }
  void resetPan() { panX_ = 0.0f; panY_ = 0.0f; }

private:
  void drawFrame(const Frame& frame, float slotTop, float slotHeight,
                 float windowWidth, bool animateIn, float animProgress);
  void drawPhaseSquares(const Phases& phase, float slotTop, float slotHeight,
                        float windowWidth, bool animateIn,
                        float animProgress);

  SDL_Renderer* m_renderer;
  Square square;
  Text text;
  float panX_ = 0.0f;
  float panY_ = 0.0f;
};
