#include "Array.h"

#include <string>

void Array::create(SDL_Renderer* m_renderer, TTF_TextEngine* engine,
                   const TraceVariable& variable,
                   const TraceHighlight& highlight, std::size_t row,
                   std::size_t totalRows) {
  constexpr float boxWidth = 64.0f;
  constexpr float boxHeight = 64.0f;
  constexpr float indexHeight = 24.0f;
  constexpr float titleGap = 4.0f;
  constexpr float rowGap = 12.0f;
  constexpr float boxSpacing = 80.0f;

  if (labels.size() <= row)
    labels.resize(row + 1);
  std::vector<Text>& rowLabels = labels[row];

  const VarValue& values = variable.value;
  const std::string title =
      variable.name + " (size: " + std::to_string(values.size()) + ")";

  if (rowLabels.empty())
    rowLabels.emplace_back(engine, title);
  else
    rowLabels[0].setString(title);

  int titleWidth = 0;
  int titleHeight = 0;
  rowLabels[0].getSize(&titleWidth, &titleHeight);
  const float arrayWidth =
      values.empty()
          ? boxWidth
          : boxWidth + static_cast<float>(values.size() - 1) * boxSpacing;
  int outputWidth = 0;
  int outputHeight = 0;
  if (!SDL_GetCurrentRenderOutputSize(m_renderer, &outputWidth,
                                      &outputHeight)) {
    SDL_LogError(SDL_LOG_CATEGORY_ERROR,
                 "Failed to get renderer output size: %s", SDL_GetError());
    return;
  }

  const float firstBoxX = (outputWidth - arrayWidth) / 2.0f;
  const float panelHeight = titleHeight + titleGap + boxHeight + indexHeight;
  const float totalHeight =
      panelHeight * totalRows + rowGap * (totalRows - 1);
  const float firstTitleY = (outputHeight - totalHeight) / 2.0f;
  const float titleY = firstTitleY + row * (panelHeight + rowGap);
  const float boxY = titleY + titleHeight + titleGap;

  rowLabels[0].draw(firstBoxX + (arrayWidth - titleWidth) / 2.0f,
                    titleY);

  squareLabel.setBackgroundColor({0, 0, 0, 0});

  for (std::size_t i = 0; i < values.size(); ++i) {
    const float x = firstBoxX + static_cast<float>(i) * boxSpacing;
    const bool isHighlighted =
        highlight.iterable == variable.name && highlight.index >= 0 &&
        static_cast<std::size_t>(highlight.index) == i;
    squares.setBackgroundColor(
        isHighlighted ? SDL_Color{255, 190, 0, 255}
                      : SDL_Color{255, 0, 0, 255});
    squares.create(m_renderer, x, boxY, boxWidth, boxHeight);

    const std::string value = values[i].dump();
    const std::string index = std::to_string(i);

    const std::size_t valueTextIndex = 1 + i * 2;
    const std::size_t indexTextIndex = valueTextIndex + 1;

    if (rowLabels.size() <= valueTextIndex)
      rowLabels.emplace_back(engine, value);
    else
      rowLabels[valueTextIndex].setString(value);

    if (rowLabels.size() <= indexTextIndex)
      rowLabels.emplace_back(engine, index);
    else
      rowLabels[indexTextIndex].setString(index);

    squareLabel.create(m_renderer, x, boxY + boxHeight, boxWidth, indexHeight);

    int textWidth = 0;
    int textHeight = 0;
    rowLabels[valueTextIndex].getSize(&textWidth, &textHeight);
    rowLabels[valueTextIndex].draw(
        x + (boxWidth - textWidth) / 2.0f,
        boxY + (boxHeight - textHeight) / 2.0f);

    int indexWidth = 0;
    int indexTextHeight = 0;
    rowLabels[indexTextIndex].getSize(&indexWidth, &indexTextHeight);
    rowLabels[indexTextIndex].draw(
        x + (boxWidth - indexWidth) / 2.0f,
        boxY + boxHeight + (indexHeight - indexTextHeight) / 2.0f);
  }
}
