// Rebuilds assets/js/mark3d.js. Only needed after editing src/3d/mark3d.js.
// First, in any folder: npm install three esbuild
// Then, from the project root: node src/3d/bundle.mjs <that folder>/node_modules
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';

const modules = resolve(process.argv[2] || 'node_modules');
const esbuild = createRequire(join(modules, 'x.js'))('esbuild');
await esbuild.build({
  entryPoints: ['src/3d/mark3d.js'], outfile: 'assets/js/mark3d.js', nodePaths: [modules],
  bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'eof', logLevel: 'info'
});
