import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_API_HOST = "http://127.0.0.1:8000" } = loadEnv(mode, process.cwd(), "");
  return {
    esbuild: { jsx: "automatic" },
    server: { proxy: Object.fromEntries(["auth", "buyer", "maker", "subscriptions", "csrf", "contact"].map((key) => [`/${key}`, { target: VITE_API_HOST, changeOrigin: true, secure: false }])) },
  };
});
