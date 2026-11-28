import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/main/companion.ts'],
  format: ['cjs'],
  platform: 'node',
  target: 'node22',
  outDir: 'dist/companion',
  clean: true,
  splitting: false,
  bundle: true,
  noExternal: [/^(?!electron$)/],
  external: ['electron'],
  sourcemap: true,
});
