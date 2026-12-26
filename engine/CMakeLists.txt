cmake_minimum_required(VERSION 4.3.0)
project(engine LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/$<CONFIGURATION>")
set(CMAKE_LIBRARY_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/$<CONFIGURATION>")

include (FetchContent)

FetchContent_Declare(
  SDL3
  GIT_REPOSITORY git@github.com:libsdl-org/SDL.git
  GIT_TAG release-3.4.22
  GIT_SHALLOW TRUE
  EXCLUDE_FROM_ALL
)

FetchContent_Declare(
  json
  URL https://github.com/nlohmann/json/releases/download/v3.12.0/json.tar.xz
)

FetchContent_MakeAvailable(SDL3)
FetchContent_MakeAvailable(json)

add_executable(engine WIN32
  main.cpp
  src/App.cpp
  src/json/JsonManager.cpp
  src/shapes/square/Square.cpp
  src/components/array/Array.cpp
)

set(TRACE_JSON "${CMAKE_CURRENT_SOURCE_DIR}/src/json/trace.json")
set_property(TARGET engine APPEND PROPERTY LINK_DEPENDS "${TRACE_JSON}")

target_link_libraries(engine PRIVATE
  SDL3::SDL3
  nlohmann_json::nlohmann_json
)

add_custom_command(TARGET engine POST_BUILD
  COMMAND ${CMAKE_COMMAND} -E copy_if_different
  "${CMAKE_CURRENT_SOURCE_DIR}/src/json/trace.json"
  "$<TARGET_FILE_DIR:engine>/trace.json"
)
