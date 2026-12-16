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
- Python 3 and a Groq API key

### Build and run
Configure the generator key in `generator/.env`:
```env
GROQ_API_KEY=your_groq_api_key
```

In the first terminal, install and start the generator API:
```bash
cd generator
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn api:app --host 127.0.0.1 --port 8000
```

In a second terminal, build the SDL3 engine and start the web app:
```bash
cd web
npm run build:engine
npm run dev
```
The playground sends uploaded source files to the generator API. Its validated animation JSON is sent to the SDL3 WebAssembly engine in the right panel.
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
