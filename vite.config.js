import path from "path"
import fs from "fs"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
server: { 
    port: 5174,
    // https: {
    //   key: fs.readFileSync('./ruphin.key'),
    //   cert: fs.readFileSync('./ruphin.crt'),
    // },
  },
})