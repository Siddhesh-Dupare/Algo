#include "Variable.h"

#include <string>

void Variable::create(SDL_Renderer* renderer, TTF_TextEngine* engine,
                      const TraceVariable& variable, std::size_t position) {
  constexpr float boxWidth = 120.0f;
  constexpr float boxHeight = 48.0f;
  constexpr float columnSpacing = 160.0f;
  constexpr float rowSpacing = 90.0f;
  constexpr float firstX = 100.0f;
  constexpr float firstY = 220.0f;

  const std::size_t column = position % 3;
  const std::size_t row = position / 3;
  const float x = firstX + static_cast<float>(column) * columnSpacing;
  const float y = firstY + static_cast<float>(row) * rowSpacing;
  const std::size_t nameLabelIndex = position * 2;
  const std::size_t valueLabelIndex = nameLabelIndex + 1;
  const std::string value = variable.value.is_string()
                                ? variable.value.get<std::string>()
                                : variable.value.dump();

  if (labels.size() <= nameLabelIndex)
    labels.emplace_back(engine, variable.name);
  else
    labels[nameLabelIndex].setString(variable.name);

  if (labels.size() <= valueLabelIndex)
    labels.emplace_back(engine, value);
  else
    labels[valueLabelIndex].setString(value);

  int nameWidth = 0;
  int nameHeight = 0;
  labels[nameLabelIndex].getSize(&nameWidth, &nameHeight);
  labels[nameLabelIndex].draw(
      x + (boxWidth - nameWidth) / 2.0f,
      y + (24.0f - nameHeight) / 2.0f);

  box.create(renderer, x, y + 24.0f, boxWidth, boxHeight);

  int valueWidth = 0;
  int valueHeight = 0;
  labels[valueLabelIndex].getSize(&valueWidth, &valueHeight);
  labels[valueLabelIndex].draw(
      x + (boxWidth - valueWidth) / 2.0f,
      y + 24.0f + (boxHeight - valueHeight) / 2.0f);
}
