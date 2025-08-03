import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['enterprise-ui-app-tunnel-w0030qt1.devinapps.com', 'enterprise-ui-app-tunnel-xl4vvqve.devinapps.com', 'enterprise-ui-app-tunnel-c72klxsk.devinapps.com', 'enterprise-ui-app-tunnel-12qtvimv.devinapps.com'],
    proxy: {
      '/api': {
        target: 'https://app-ndkroppj.fly.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: true,
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
  },
})

