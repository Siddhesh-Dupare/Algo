# Algolens

> Cross-platform algorithm visualization and code execution platform for learning Data Structures and Algorithms.

![Next JS](https://img.shields.io/badge/Next-black.svg?style=for-the-badge&logo=next.js&logoColor=white)
![Spring](https://img.shields.io/badge/spring-%236DB33F.svg?style=for-the-badge&logo=spring&logoColor=white)
![C++](https://img.shields.io/badge/c++-%2300599C.svg?style=for-the-badge&logo=c%2B%2B&logoColor=white)

## Screenshots
## Table of Contents
- [Installation & Setup](#installation--setup)
  - [Frontend Installation](#frontend-setup)
  - [Backend Installation](#backend-setup)
  - [Desktop Installation](#desktop-setup)
## Introduction
## Features
## Demo
## System Architecture
## Technology Stack
## Project Structure
## Installation & Setup

Choose the component you want to set up below to view its installation steps.

<details id="frontend-setup">
    <summary>Frontend setup</summary>

### Prerequisites
- Node.js
- npm or yarn

### Steps
1. Navigate to the frontend directory
```bash
cd frontend 
```
2. Install dependencies:
```bash
npm install
```
3. Start the local development server:
```bash
npm run dev
```
</details>

<details id="webassembly-engine-setup">
    <summary>WebAssembly visualization engine</summary>

### Prerequisites
- Emscripten SDK (with `emcmake` and `emcc` available on `PATH`)
- Node.js and npm

### Build and run
From the `web` directory, build the SDL3 engine for the browser and start the web app:
```bash
npm run build:engine
npm run dev
```
The build puts the generated WebAssembly files under `web/public/engine`, where the playground loads the SDL3 canvas in its right panel.
</details>

<details id="backend-setup">
    <summary>Backend setup</summary>

### Prerequisites
- Java
- Gradle

### Steps
1. Navigate to the backend directory
```bash
cd backend 
```
2. Build the project
```bash
./gradlew build
```
3. Run the application
```bash
./gradlew.bat bootRun
```
</details>

<details id="desktop-setup">
    <summary>Desktop Setup</summary>

### Prerequisites
- Cmake
- Ninja
- C++

### Steps
1. Navigate to the desktop directory
```bash
cd desktop
```
2. Create a build directory
```bash
mkdir build
```
3. Navigate to the build directory
```bash
cd build
```
4. Run CMake to configure the build
```bash
cmake .. -G Ninja
```
5. Build the project
```bash
cmake --build .
```
6. Run the application
```bash
AlgoLens.exe
```
</details>

<details>
    <summary>Python Setup</summary>

<p>pytest run for model test</p>
<code>python -m pytest tests/test_response.py -v</code>
</details>

## Configuration
## Usage
## Execution Flow
## Architecture Components
## Folder Explanation
