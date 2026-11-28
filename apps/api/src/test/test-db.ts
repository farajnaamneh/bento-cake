import { existsSync } from "node:fs";

// Test database helpers. Tests run against a separate database (bento_test), never the dev one.
// TEST_DATABASE_URL wins. Otherwise the URL is DATABASE_URL with the database name swapped to bento_test.

export function testDatabaseUrl(): string | undefined {
  if (existsSync(".env")) {
    process.loadEnvFile(".env");
  }
  const explicit = process.env.TEST_DATABASE_URL;
  if (explicit) return explicit;
  const dev = process.env.DATABASE_URL;
  if (!dev) return undefined;
  const url = new URL(dev);
  url.pathname = "/bento_test";
  return url.toString();
}

/** The tests drop and recreate the schema, so refuse any database whose name does not say "test". */
export function assertIsTestDatabase(connectionString: string): void {
  const name = new URL(connectionString).pathname.replace(/^\//, "");
  if (!name.includes("test")) {
    throw new Error(`Refusing to run DB tests on database "${name}": its name must contain "test"`);
  }
}
