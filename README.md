# LearnByTrace

LearnByTrace is a learning platform that turns uploaded source code into a step-by-step algorithm visualization. The Next.js app sends source code to Groq from a server-side API route, which returns animation JSON for an SDL3 engine compiled to WebAssembly.

> **Project status:** The playground, generator flow, and WebAssembly visualizer are implemented. The sign-in and sign-up forms are currently UI-only. The Express/MongoDB authentication backend is a scaffold and is not yet fully connected to the web forms or database.

## Project structure

```text
backend/     Express authentication API scaffold (Node.js, Mongoose, Zod)
engine/      C++/SDL3 visualization engine and WebAssembly build
generator/   Legacy Python generator implementation
web/         Next.js application and playground UI
```

## Requirements

- Node.js and npm
- A Groq API key for code-to-animation generation
- Emscripten SDK (`emcmake` and `emcc`) and CMake to build the browser engine
- Docker, if you want to run MongoDB locally
- Python 3 and pip, only if you want to run the legacy generator or its tests

## Run locally

### 1. Configure Groq

Create `web/.env.local` and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
```

Keep this key server-side; do not prefix it with `NEXT_PUBLIC_` or commit the `.env.local` file.

### 2. Build the WebAssembly engine and start the web app

Make sure the Emscripten SDK is activated in your terminal so `emcmake` is available. Then:

```bash
cd web
npm install
npm run build:engine
npm run dev
```

Open [http://localhost:3000/playground](http://localhost:3000/playground). Upload a source file to generate and display its visualization. The playground limits source files to 100 KB.

The generated engine files are written to `web/public/engine/` and are intentionally excluded from Git. Rebuild them with `npm run build:engine` when needed.

The web app handles generation through `POST /api/generate`, which calls Groq from the server and validates the returned animation JSON. The playground limits source files to 100 KB.

### Run the native SDL visualizer

The native engine reads `engine/src/json/trace.json`; CMake copies it next to the executable when building:

```bash
cmake -S engine -B engine/build
cmake --build engine/build --target engine
./engine/build/engine
```

Use **Right Arrow** or **Space** to advance one trace frame, **Left Arrow** to go back, and **Escape** to exit. Array values and indices are shown in centered rows; the active loop index highlights its array cell, and the frame description appears at the bottom.

Trace frames use `changes` for variable updates, so the engine carries unchanged values forward between frames. Optional `highlight` metadata identifies the iterable and index to highlight, while `description` supplies the text shown for that frame.

## Local MongoDB

For local development only, you can start an unauthenticated MongoDB container bound to your machine:

```bash
docker run -d \
  --name learnbytrace-mongodb \
  -p 127.0.0.1:27017:27017 \
  -v learnbytrace-mongo-data:/data/db \
  mongo:8.0
```

The local connection URI is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/learnbytrace
```

This database is not exposed to the network. Do not expose an unauthenticated MongoDB instance publicly or use it as a production database.

## Authentication backend status

The `backend/` directory contains an Express API scaffold with signup-related controller, schema, model, and tests. The web forms are not connected to it yet; sign-in, session handling, and database connection setup still need implementation before authentication is usable. The MongoDB instructions above are for local development.

## Tests and checks

Legacy Python generator tests (optional):

```bash
cd generator
source .venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest -q
```

Web lint and production build:

```bash
cd web
npm run lint
npm run build
```

Browser engine build:

```bash
cd web
npm run build:engine
```

## Deployment notes

- Deploy the Next.js app and configure `GROQ_API_KEY` as a server-side secret in the hosting environment; do not commit `.env` files.
- Use a hosted MongoDB deployment with authentication and TLS for production, and set its URI as a secret on the backend host.
- The authentication backend and UI still need to be connected before production sign-in/sign-up is available.
- The `localhost` MongoDB address in the local setup is only for development.
