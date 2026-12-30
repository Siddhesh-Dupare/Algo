#include "Array.h"

#include <string>

void Array::create(SDL_Renderer* m_renderer, TTF_TextEngine* engine,
                   const TraceVariable& variable) {
  constexpr float boxWidth = 100.0f;
  constexpr float boxHeight = 100.0f;
  constexpr float indexHeight = 28.0f;
  constexpr float boxY = 40.0f;
  constexpr float firstBoxX = 100.0f;
  constexpr float boxSpacing = 120.0f;

  const VarValue& values = variable.value;
  const std::string title =
      variable.name + " (size: " + std::to_string(values.size()) + ")";

  if (labels.empty())
    labels.emplace_back(engine, title);
  else
    labels[0].setString(title);

  int titleWidth = 0;
  int titleHeight = 0;
  labels[0].getSize(&titleWidth, &titleHeight);
  const float arrayWidth =
      values.empty()
          ? boxWidth
          : boxWidth + static_cast<float>(values.size() - 1) * boxSpacing;
  labels[0].draw(firstBoxX + (arrayWidth - titleWidth) / 2.0f,
                 (boxY - titleHeight) / 2.0f);

  squareLabel.setBackgroundColor({0, 0, 0, 0});

  for (std::size_t i = 0; i < values.size(); ++i) {
    const float x = firstBoxX + static_cast<float>(i) * boxSpacing;
    squares.create(m_renderer, x, boxY, boxWidth, boxHeight);

    const std::string value = values[i].dump();
    const std::string index = std::to_string(i);
    const std::size_t valueTextIndex = 1 + i * 2;
    const std::size_t indexTextIndex = valueTextIndex + 1;

    if (labels.size() <= valueTextIndex)
      labels.emplace_back(engine, value);
    else
      labels[valueTextIndex].setString(value);

    if (labels.size() <= indexTextIndex)
      labels.emplace_back(engine, index);
    else
      labels[indexTextIndex].setString(index);

    squareLabel.create(m_renderer, x, boxY + boxHeight, boxWidth, indexHeight);

    int textWidth = 0;
    int textHeight = 0;
    labels[valueTextIndex].getSize(&textWidth, &textHeight);
    labels[valueTextIndex].draw(
        x + (boxWidth - textWidth) / 2.0f,
        boxY + (boxHeight - textHeight) / 2.0f);

    int indexWidth = 0;
    int indexTextHeight = 0;
    labels[indexTextIndex].getSize(&indexWidth, &indexTextHeight);
    labels[indexTextIndex].draw(
        x + (boxWidth - indexWidth) / 2.0f,
        boxY + boxHeight + (indexHeight - indexTextHeight) / 2.0f);
  }
}
