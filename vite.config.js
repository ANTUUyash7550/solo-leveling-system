import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Change 'solo-leveling-system' to match your exact GitHub repo name
// e.g. if your repo is github.com/yadavyash61/hunter-system → base: '/hunter-system/'
export default defineConfig({
  plugins: [react()],
  base: "/solo-leveling-system/",
});
