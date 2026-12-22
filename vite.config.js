import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    minify: true,
    rolldownOptions: {
      output: {
        entryFileNames: 'main.js',
      },
    },
  },
});
