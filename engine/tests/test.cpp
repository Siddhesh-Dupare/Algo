#include <catch2/catch_test_macros.hpp>
#include "../src/components/json/JsonManager.h"
#include <string_view>

TEST_CASE("Testing the config json file", "[ReadJson]") {
  JsonManager read;

  SECTION ("failed to get the correct file path of the json file") {
    std::string_view TEMP_PATH = "src/reading/config.json";

    REQUIRE (TEMP_PATH != read.getJsonPath());
  }
}

TEST_CASE("JsonManager loads generated animation JSON", "[ReadJson]") {
  JsonManager manager;
  constexpr std::string_view animation = R"({
    "frame_1": {
      "initialization": {
        "type": "int",
        "name": "value",
        "value": "1",
        "size": 1,
        "renderInfo": {
          "objectType": "square",
          "boxWidth": 90,
          "boxHeight": 90,
          "gap": 10
        },
        "transition": {
          "enter": "fadeIn",
          "exit": "stay",
          "durationMs": 500
        }
      }
    }
  })";

  REQUIRE(manager.loadJsonFromString(animation));
  REQUIRE(manager.getSteps().size() == 1);
  REQUIRE(manager.getSteps().front().frameKey == "frame_1");
}

TEST_CASE("JsonManager keeps the prior animation when JSON is invalid", "[ReadJson]") {
  JsonManager manager;
  REQUIRE(manager.loadJson());
  const auto previousFrameCount = manager.getSteps().size();

  REQUIRE_FALSE(manager.loadJsonFromString(R"({"frame_1": {}})"));
  REQUIRE(manager.getSteps().size() == previousFrameCount);
}
