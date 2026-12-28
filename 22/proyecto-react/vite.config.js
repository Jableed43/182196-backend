import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    // Puerto PROPIO: el integrador usa el 5173, este el 5174.
    server: { port: 5174 }
});
