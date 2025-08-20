"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vite_1 = require("vite");
const plugin_react_1 = __importDefault(require("@vitejs/plugin-react"));
const path_1 = __importDefault(require("path"));
const node_url_1 = require("node:url");
const __dirname = path_1.default.dirname((0, node_url_1.fileURLToPath)(import.meta.url));
exports.default = (0, vite_1.defineConfig)(({ mode }) => {
    const env = (0, vite_1.loadEnv)(mode, process.cwd(), '');
    return {
        plugins: [
            (0, plugin_react_1.default)({
                jsxRuntime: 'automatic',
                jsxImportSource: 'react',
            }),
        ],
        resolve: {
            alias: {
                "@": path_1.default.resolve(__dirname, "client", "src"),
                "@shared": path_1.default.resolve(__dirname, "shared"),
                "@assets": path_1.default.resolve(__dirname, "attached_assets"),
            },
        },
        root: path_1.default.resolve(__dirname, "client"),
        build: {
            outDir: path_1.default.resolve(__dirname, "dist"),
            emptyOutDir: true,
        },
        server: {
            hmr: {
                overlay: false
            },
            fs: {
                strict: false,
            },
        },
        define: {
            'import.meta.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL || ''),
        },
    };
});
//# sourceMappingURL=vite.config.js.map