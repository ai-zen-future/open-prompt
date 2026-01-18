import { defineConfig } from 'tsup';

export default defineConfig({
  entry: [
    'index.ts',
    'llm/index.ts',
    'prompts/index.ts',
    'strategy/index.ts',
  ],
  format: ['esm'],
  dts: false, // Use tsc for DTS generation
  clean: true,
  treeshake: true,
  splitting: false,
  sourcemap: true,
  tsconfig: './tsconfig.json',
});
