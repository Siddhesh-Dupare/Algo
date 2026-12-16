cmake_minimum_required(VERSION 3.20)
project(AlgoLens LANGUAGES CXX C)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include(FetchContent)

set(SDL_TESTS OFF CACHE BOOL "" FORCE)
set(SDL_EXAMPLES OFF CACHE BOOL "" FORCE)
set(SDLTTF_VENDORED ON CACHE BOOL "" FORCE)
set(SDLTTF_SAMPLES OFF CACHE BOOL "" FORCE)

if(EMSCRIPTEN)
  set(SDL_SHARED OFF CACHE BOOL "" FORCE)
  set(SDL_STATIC ON CACHE BOOL "" FORCE)
  set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
endif()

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

if(EMSCRIPTEN)
  FetchContent_MakeAvailable(SDL3 SDL3_ttf json)
else()
  FetchContent_MakeAvailable(SDL3 SDL3_ttf json Catch2)
endif()

add_executable(game
  main.cpp
  src/App.cpp
  src/components/render/Playback.cpp
  src/components/render/FrameRenderer.cpp
  src/components/json/JsonManager.cpp
  src/components/objects/square/Square.cpp
  src/components/text/Text.cpp
)

target_link_libraries(game PRIVATE
  SDL3::SDL3
  SDL3_ttf::SDL3_ttf
  nlohmann_json::nlohmann_json
)

if(EMSCRIPTEN)
  set(ENGINE_WEB_OUTPUT_DIR "${CMAKE_CURRENT_SOURCE_DIR}/../web/public/engine")
  file(MAKE_DIRECTORY "${ENGINE_WEB_OUTPUT_DIR}")

  set_target_properties(game PROPERTIES
    OUTPUT_NAME "algolens-engine"
    RUNTIME_OUTPUT_DIRECTORY "${ENGINE_WEB_OUTPUT_DIR}"
    SUFFIX ".html"
  )
  set_property(TARGET game APPEND PROPERTY LINK_DEPENDS
    "${CMAKE_CURRENT_SOURCE_DIR}/web_shell.html"
  )

  target_compile_definitions(game PRIVATE
    CONFIG_PATH="/src/components/json/config.json"
    FONT_DIR="/assets/fonts"
  )

  target_link_options(game PRIVATE
    "--shell-file=${CMAKE_CURRENT_SOURCE_DIR}/web_shell.html"
    "-sALLOW_MEMORY_GROWTH=1"
    "-sENVIRONMENT=web"
    "-sFORCE_FILESYSTEM=1"
    "-sEXIT_RUNTIME=0"
    "SHELL:--preload-file ${CMAKE_CURRENT_SOURCE_DIR}/assets@/assets"
    "SHELL:--preload-file ${CMAKE_CURRENT_SOURCE_DIR}/src/components/json/config.json@/src/components/json/config.json"
  )
else()
  # Absolute paths baked in at build time so the game works from any directory.
  target_compile_definitions(game PRIVATE
    CONFIG_PATH="${CMAKE_CURRENT_SOURCE_DIR}/src/components/json/config.json"
    FONT_DIR="${CMAKE_CURRENT_SOURCE_DIR}/assets/fonts"
  )

  # Copy assets next to the executable at every configure (fonts etc.).
  file(COPY "${CMAKE_CURRENT_SOURCE_DIR}/assets" DESTINATION "${CMAKE_BINARY_DIR}")

  # Copy config.json next to the executable so runtime can find it.
  add_custom_command(TARGET game POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E make_directory
        "$<TARGET_FILE_DIR:game>/src/components/json"
    COMMAND ${CMAKE_COMMAND} -E copy
        "${CMAKE_CURRENT_SOURCE_DIR}/src/components/json/config.json"
        "$<TARGET_FILE_DIR:game>/src/components/json/config.json"
    COMMENT "Copying config.json to build output directory"
  )

  # Testing framework
  add_executable(test
    tests/test.cpp
    src/components/json/JsonManager.cpp
  )
  target_link_libraries(test PRIVATE
    Catch2::Catch2WithMain
    nlohmann_json::nlohmann_json
  )
  target_compile_definitions(test PRIVATE
    CONFIG_PATH="${CMAKE_CURRENT_SOURCE_DIR}/src/components/json/config.json"
  )
endif()
