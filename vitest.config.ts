import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

// Keep the app's transform, jsdom and PWA stub, but never load a developer's .env files.
export default mergeConfig(viteConfig, defineConfig({
  envDir: false,
  test: { exclude: [...configDefaults.exclude, 'work/**', 'outputs/**'] },
}));
