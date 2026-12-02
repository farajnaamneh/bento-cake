import { existsSync } from "node:fs";
import { createApp } from "./app";

// Local development reads apps/api/.env. On Render the variables come from the dashboard.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

// `||` not `??`: an empty PORT= in .env would give Number("") = 0, a random port.
const port = Number(process.env.PORT || 4000);

createApp().listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
