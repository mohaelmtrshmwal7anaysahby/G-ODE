import {defineConfig} from "vite";import react from "@vitejs/plugin-react";import {fileURLToPath} from "node:url";
const at=p=>fileURLToPath(new URL(p,import.meta.url));
// two pages: the shop (index.html) and the owner's page (admin.html → /admin on Cloudflare Pages)
export default defineConfig({plugins:[react()],build:{rollupOptions:{input:{main:at("./index.html"),admin:at("./admin.html")}}}});
