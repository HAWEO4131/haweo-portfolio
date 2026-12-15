import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1];

export default defineConfig({
  plugins: [
    {
      name: 'serve-portfolio-subpages',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') return next();
          const { pathname, search } = new URL(req.url || '/', 'http://localhost');
          const base = server.config.base;
          if (!pathname.startsWith(base)) return next();
          const entry = /^(pricing|longxiaogou|aigc(?:\/(?:yunnan|diansheng))?)(\/(?:index\.html)?)?$/.exec(pathname.slice(base.length));
          if (!entry) return next();
          if (!entry[2]) {
            res.writeHead(308, { Location: pathname + '/' + search });
            res.end();
            return;
          }
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : readFileSync(resolve(server.config.publicDir, entry[1], 'index.html')));
        });
      },
    },
    react(),
  ],
  base: repoName ? `/${repoName}/` : '/',
});
