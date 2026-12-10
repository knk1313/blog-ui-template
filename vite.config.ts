import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { centerNotoSansJp } from "./src/styles/fontMetrics.ts";

export default defineConfig({
  plugins: [centerNotoSansJp(), react()],
  test: {
    environment: "node",
    css: { include: [/tokens\.css/, /\.css\?raw$/] },
  },
});
