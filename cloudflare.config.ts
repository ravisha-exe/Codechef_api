import { defineConfig } from 'cf/config';
import * as entrypoint from './src/worker.js' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'codechef-api',
    entrypoint,
    compatibilityDate: '2026-12-26',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    observability: { enabled: true, traces: { enabled: true, headSamplingRate: 0.01 } },
  },
});
