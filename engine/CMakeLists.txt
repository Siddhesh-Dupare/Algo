cmake_minimum_required(VERSION 3.20)
project(AlgoLens LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

set(SDL_TESTS OFF CACHE BOOL "" FORCE)
set(SDL_EXAMPLES OFF CACHE BOOL "" FORCE)
set(SDLTTF_VENDORED ON CACHE BOOL "" FORCE)
set(SDLTTF_SAMPLES OFF CACHE BOOL "" FORCE)

FetchContent_Declare(
  SDL3
  GIT_REPOSITORY https://github.com/libsdl-org/SDL.git
  GIT_TAG release-3.4.20
  GIT_SHALLOW TRUE
)

FetchContent_Declare(
  SDL3_ttf
  GIT_REPOSITORY https://github.com/libsdl-org/SDL_ttf.git
  GIT_TAG release-3.2.2
  GIT_SHALLOW TRUE
  GIT_SUBMODULES_RECURSE TRUE
)

FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
)

FetchContent_Declare(
  Catch2
  GIT_REPOSITORY https://github.com/catchorg/Catch2.git
  GIT_TAG v3.16.1
)

FetchContent_MakeAvailable(SDL3 SDL3_ttf json Catch2)

add_executable(game
  main.cpp
  src/App.cpp
  src/Playback.cpp
  src/FrameRenderer.cpp
  src/reading/JsonManager.cpp
  src/objects/square/Square.cpp
  src/components/text/Text.cpp
)

target_link_libraries(game PRIVATE
  SDL3::SDL3
  SDL3_ttf::SDL3_ttf
  nlohmann_json::nlohmann_json
)

# Absolute paths baked in at build time so the game works from any directory.
target_compile_definitions(game PRIVATE
  CONFIG_PATH="${CMAKE_CURRENT_SOURCE_DIR}/src/reading/config.json"
  FONT_DIR="${CMAKE_CURRENT_SOURCE_DIR}/assets/fonts"
)

# Copy assets next to the executable at every configure (fonts etc.).
file(COPY "${CMAKE_CURRENT_SOURCE_DIR}/assets" DESTINATION "${CMAKE_BINARY_DIR}")

# Testing framework
add_executable(test
  tests/test.cpp
  src/reading/JsonManager.cpp
)
target_link_libraries(test PRIVATE
  Catch2::Catch2WithMain
  nlohmann_json::nlohmann_json
)
target_compile_definitions(test PRIVATE
  CONFIG_PATH="${CMAKE_CURRENT_SOURCE_DIR}/src/reading/config.json"
)
