import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Dev mein /api ke saare calls Express server (port 5000) ko forward ho jaate hain
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { "/api": "http://localhost:5000" } },
});
