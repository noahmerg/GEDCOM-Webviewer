import { fileURLToPath, URL } from 'node:url';

import { PrimeVueResolver } from '@primevue/auto-import-resolver';
import vue from '@vitejs/plugin-vue';
import Components from 'unplugin-vue-components/vite';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// https://vitejs.dev/config/
export default defineConfig({
    base: './',
    build: {
        // empty dist folder
        emptryOutDir: true,

        // every css file gets exported into one file
        cssCodeSplit: false,

        // images and fonts get converted to inline base64
        assetsInlineLimit: 10_000_000,

        // kein js code splitting
        rollupOptions: {
            output: {
                //alle chunks zusammenziehen
                manualChunks: null,
                // dynamic inports werden inlined
                inlineDynamicImports: true,
                // keine Hashes in den Dateinamen
                entryFileNames: `index.js`,
                assetFileNames: (chunkInfo) => {
                    if (chunkInfo.name === 'style') return 'style.css';
                    return '[name][extname]';
                }
            }
        }
    },
    // only import important dependencies and not literally every import
    optimizeDeps: {
        noDiscovery: true,
    },
    plugins: [
        // vite plugin to resolve vue components
        vue(),
        // gives every component access to PrimeVue Component so they dont have to be imported
        Components({
            resolvers: [PrimeVueResolver()]
        }),
        viteSingleFile({
            inlinePattern: [
                '**/*', // Match all files
                '!data/gedcom_data.json', // But exclude gedcom_data.json
            ]
        })
    ],
    resolve: {
        // instead of "../../components/Foo.vue" you can type "@/components/Foo.vue" for examples
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    // keep file names instead fo "name-hash.xxx"
    terserOptions: {
        keep_fnames: true
    }
});
