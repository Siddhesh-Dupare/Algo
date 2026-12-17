# AlgoLens

AlgoLens is a learning platform that turns uploaded source code into a step-by-step algorithm visualization. The web playground sends source code to a Python generator, which produces animation JSON for an SDL3 engine compiled to WebAssembly.

> **Project status:** The playground, generator flow, and WebAssembly visualizer are implemented. The sign-in and sign-up forms are currently UI-only. The Express/MongoDB authentication backend is a scaffold and is not yet fully connected to the web forms or database.

## Project structure

```text
backend/     Express authentication API scaffold (Node.js, Mongoose, Zod)
engine/      C++/SDL3 visualization engine and WebAssembly build
generator/   FastAPI service that generates animation JSON using Groq
web/         Next.js application and playground UI
```

## Requirements

- Node.js and npm
- Python 3 and pip
- A Groq API key for code-to-animation generation
- Emscripten SDK (`emcmake` and `emcc`) and CMake to build the browser engine
- Docker, if you want to run MongoDB locally

## Run locally

### 1. Configure and run the generator

Create `generator/.env` and add your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key
```

Install the Python dependencies and start the API:

```bash
cd generator
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn api:app --host 127.0.0.1 --port 8000
```

Keep this terminal running. The generator accepts `POST /generate` requests containing a filename and source code, and returns validated animation JSON.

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

The web app proxies generation requests through `POST /api/generate`. By default, it forwards to `http://127.0.0.1:8000`; set `GENERATOR_API_URL` in the web environment if your generator runs elsewhere.

## Local MongoDB

For local development only, you can start an unauthenticated MongoDB container bound to your machine:

```bash
docker run -d \
  --name algolens-mongodb \
  -p 127.0.0.1:27017:27017 \
  -v algolens-mongo-data:/data/db \
  mongo:8.0
```

The local connection URI is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/algolens
```

This database is not exposed to the network. Do not expose an unauthenticated MongoDB instance publicly or use it as a production database.

## Authentication backend status

The `backend/` directory contains an Express API scaffold with signup-related controller, schema, model, and tests. The web forms are not connected to it yet; sign-in, session handling, and database connection setup still need implementation before authentication is usable. The MongoDB instructions above are for local development.

## Tests and checks

Generator tests:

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

Native engine build and tests (CMake fetches its native dependencies):

```bash
cmake -S engine -B engine/build
cmake --build engine/build --target game test
./engine/build/test
```

Browser engine build:

```bash
cd web
npm run build:engine
```

## Deployment notes

- Deploy the Next.js app to Vercel and set `GENERATOR_API_URL` to the publicly reachable generator service.
- Deploy the FastAPI generator separately and configure `GROQ_API_KEY` as a secret in that host's environment; do not commit `.env` files.
- Use a hosted MongoDB deployment with authentication and TLS for production, and set its URI as a secret on the backend host.
- The authentication backend and UI still need to be connected before production sign-in/sign-up is available.
- The `localhost` MongoDB and generator addresses in the local setup are only for development.
