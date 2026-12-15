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
