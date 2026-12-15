cmake_minimum_required(VERSION 3.20)
project(AlgoLens LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

FetchContent_Declare(
  SDL3
  GIT_REPOSITORY https://github.com/libsdl-org/SDL.git 
  GIT_TAG release-3.4.20
  GIT_SHALLOW TRUE
)

set(SDL_TESTS OFF CACHE BOOL "" FORCE)
set(SDL_EXAMPLES OFF CACHE BOOL "" FORCE)

FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
)

FetchContent_Declare(
  Catch2
  GIT_REPOSITORY https://github.com/catchorg/Catch2.git 
  GIT_TAG v3.16.1
)

FetchContent_MakeAvailable(SDL3)
FetchContent_MakeAvailable(json)
FetchContent_MakeAvailable(Catch2)

add_executable(game
  main.cpp
  src/App.cpp
  src/components/render/Playback.cpp
  src/components/render/FrameRenderer.cpp
  src/components/json/JsonManager.cpp
  src/components/objects/square/Square.cpp
)

target_link_libraries(game PRIVATE
  SDL3::SDL3
  nlohmann_json::nlohmann_json
)

target_compile_definitions(game PRIVATE
  CONFIG_PATH="${CMAKE_CURRENT_SOURCE_DIR}/src/components/json/config.json"
)

# Testing framework
add_executable(test
  tests/test.cpp
)
target_link_libraries(test PRIVATE
  Catch2::Catch2WithMain
  nlohmann_json::nlohmann_json
)
