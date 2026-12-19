import { createApp } from "./app.js";
import { env } from "./config/env.js";

createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error(`API could not start on port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API ready on http://localhost:${env.PORT}`);
});
