import dotenv from "dotenv";
import path from "path";

// Target environment for the run, e.g. `cross-env ENV=qa playwright test`.
// Defaults to 'dev' so a plain `npx playwright test` still works locally.
const env = process.env.ENV || "dev";

// Loads the matching config/env/.env.{dev|qa|prod} file into process.env.
// Runs once per process thanks to Node's module cache, so every file that
// imports `config` from here (playwright.config.ts, fixtures, auth.setup.ts)
// is guaranteed to see the right values regardless of import order.
dotenv.config({
  path: path.resolve(__dirname, `env/.env.${env}`),
  quiet: true,
});

// Single source of truth for env-derived config. Consumers should import
// `config` below instead of reading `process.env` directly, so values stay
// typed and every required var is declared in one place.
interface EnvConfig {
  env: string;
  baseUrl: string;
  // Optional: not every test needs to be logged in, so these aren't
  // enforced here. auth.setup.ts validates and enforces them at the
  // point they're actually required.
  credentials: {
    username?: string;
    password?: string;
  };
  // Optional: only enforced where actually used (inside the db fixture),
  // so tests that don't touch the database aren't blocked by missing config
  db: {
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    name?: string;
  };
}

/**
 * Reads an env var that every test run needs, failing fast with a clear
 * error at startup instead of surfacing a confusing `undefined` deep
 * inside a page object or fixture later.
 */
function getRequiredEnvVar(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable "${key}". Check config/env/.env.${env}`,
    );
  }
  return value;
}

/**
 * Reads an env var that's only needed by specific flows (e.g. login).
 * Returns undefined instead of throwing so unrelated tests aren't blocked
 * when it's absent.
 */
function getOptionalEnvVar(key: string): string | undefined {
  return process.env[key];
}

// Resolved, typed config for the current run. Import this everywhere
// instead of touching process.env directly.
export const config: EnvConfig = {
  env,
  baseUrl: getRequiredEnvVar("BASE_URL"),
  credentials: {
    // Deliberately read from TEST_USERNAME, not USERNAME: on some shells/OSes
    // USERNAME is an existing system variable holding the OS user, which
    // silently shadows any value set here instead of using it
    username: getOptionalEnvVar("TEST_USERNAME"),
    password: getOptionalEnvVar("TEST_PASSWORD"),
  },
  db: {
    host: getOptionalEnvVar("DB_HOST"),
    port: getOptionalEnvVar("DB_PORT")
      ? Number(getOptionalEnvVar("DB_PORT"))
      : undefined,
    user: getOptionalEnvVar("DB_USER"),
    password: getOptionalEnvVar("DB_PASSWORD"),
    name: getOptionalEnvVar("DB_NAME"),
  },
};
