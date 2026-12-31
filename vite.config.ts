import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/three/build/three.core")) return "three-core";
          if (id.includes("/three/build/three.module")) return "three-renderer";
          if (
            id.includes("/node_modules/react") ||
            id.includes("/node_modules/@react-three/")
          )
            return "react-runtime";
        },
      },
    },
  },
});
