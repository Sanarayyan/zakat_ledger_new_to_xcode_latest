import { versionHubEndpoint } from './src/services/versionHubEndpoint.mjs';
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  // The app has no backend; the only required release setting is the VersionHub update service.
  if (command === 'build' && mode === 'production') {
    const env = loadEnv(mode, process.cwd(), 'VITE_');
    if (!versionHubEndpoint({ ...env, MODE: 'production' })) throw new Error('Production builds require an HTTPS VersionHub endpoint.');
  }
  return { plugins: [react()] };
})
