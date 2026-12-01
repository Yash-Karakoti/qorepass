import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Browser REST calls use /lcd → QORE_REST_PROXY_TARGET in dev/preview.
// Production: host rewrite to https://api-testnet.qore.host (see README).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const target = env.QORE_REST_PROXY_TARGET || "http://localhost:1317";
  const proxy = {
    "/lcd": {
      target,
      changeOrigin: true,
      rewrite: (p: string) => p.replace(/^\/lcd/, ""),
    },
  };

  return {
    plugins: [
      TanStackRouterVite({ target: "react", autoCodeSplitting: false }),
      tanstackStart({
        spa: {
          enabled: true,
          prerender: {
            crawlLinks: true,
          },
        },
        prerender: {
          failOnError: false,
        },
      }),
      react(),
      tailwindcss(),
      tsconfigPaths(),
    ],
    server: { port: 5173, proxy },
    preview: { proxy },
  };
});