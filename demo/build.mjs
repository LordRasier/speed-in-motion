import { build } from 'esbuild';
import fs from 'node:fs';
const buildResult = await build({
  entryPoints: ['demo/main.mjs'],
  write: false,
  bundle: true,
  format: 'iife',
  minify: true,
  legalComments: 'inline',
  target: 'es2020',
});
const src = buildResult.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const license = fs.readFileSync('node_modules/three/LICENSE', 'utf8');
fs.writeFileSync(
  'demo/index.html',
  fs
    .readFileSync('demo/template.html', 'utf8')
    .replace('/*BUNDLE*/', () => '/* Three.js\n' + license + '*/\n' + src),
);
