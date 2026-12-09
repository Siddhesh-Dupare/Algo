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


FetchContent_MakeAvailable(SDL3)

add_executable(game
  main.cpp
  src/App.cpp
)

target_link_libraries(game PRIVATE SDL3::SDL3)
