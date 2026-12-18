// @ts-check
import { defineConfig } from 'astro/config';

// Static site: `npm run build` outputs plain HTML/CSS/JS to dist/,
// which can be hosted anywhere (Netlify, Vercel, GitHub Pages, any web server).
export default defineConfig({
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
});
