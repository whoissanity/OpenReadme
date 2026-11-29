import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  server: {
    allowedHosts: ["sb-5kxbnpn70rrt.vercel.run"],
  },
  plugins: [react()],
});
