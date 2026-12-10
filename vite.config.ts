/// <reference types="vitest/config" />
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  base: "./",
  build: { chunkSizeWarningLimit: 800 },
  plugins: [react(), tailwindcss()],
  server: { port: 5310 },
  test: { environment: "jsdom" },
})
