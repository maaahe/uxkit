import { defineConfig } from 'astro/config';

// Deploy targets:
//  - Vercel / Netlify / custom domain: leave BASE_PATH unset.
//  - GitHub Pages project site: BASE_PATH=/<repo-name>  SITE_URL=https://<user>.github.io
export default defineConfig({
  site: process.env.SITE_URL || 'https://uxkit.example.com',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
