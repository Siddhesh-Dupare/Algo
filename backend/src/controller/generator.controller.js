import logger from "../logger.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const execFileAsync = promisify(execFile);
const MAX_CODE_BYTES = 100 * 1024;

export const generator = async (request, response) => {
  let workDir;
  try {
    const body = request.body;

    if (
      typeof body !== "object" ||
      body === null ||
      !("code" in body) ||
      typeof body.code !== "string" ||
      !body.code.trim()
    ) {
      return response.status(400).json({
        success: false,
        message: "Provide python source code",
      });
    }

    if (Buffer.byteLength(body.code, "utf8") > MAX_CODE_BYTES) {
      return response.status(413).json({
        success: false,
        message: "Code must be 100KB or smaller",
      });
    }

    workDir = await mkdtemp(join(tmpdir(), "learnbytrace-"));
    const sourcePath = join(workDir, "program.py");
    const tracePath = join(workDir, "trace.json");
    const tracerPath = resolve(process.cwd(), "../generator/tracer.py");
    const python = process.env.PYTHON_EXECUTABLE ?? "python3";

    await writeFile(sourcePath, body.code, { encoding: "utf8", flag: "wx" });
    await execFileAsync(python, [tracerPath, sourcePath, tracePath], {
      timeout: 30_000,
      maxBuffer: 2 * 1024 * 1024,
    });

    const trace = JSON.parse(await readFile(tracePath, "utf8"));
    return response.status(200).json({
      success: true,
      message: "JSON received",
      data: trace,
    });
  } catch (error) {
    logger.error(`JSON creator failed ${error}`);

    return response.status(500).json({
      success: false,
      message: "Internal server error",
      errors: error.message,
    });
  } finally {
    if (workDir) {
      await rm(workDir, { recursive: true, force: true });
    }
  }
};
