import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];

export default defineConfig({
  plugins: [
    {
      name: 'serve-static-pricing-page',
      configureServer(server) {
        server.middlewares.use('/pricing/', (req, res, next) => {
          if (req.url && req.url !== '/' && req.url !== '/index.html') {
            next();
            return;
          }

          const pricingHtml = readFileSync(resolve(process.cwd(), 'public/pricing/index.html'), 'utf-8');
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(pricingHtml);
        });
      },
    },
    react(),
  ],
  base: repoName ? `/${repoName}/` : '/',
});
