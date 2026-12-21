import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
export default defineConfig([...nextVitals,globalIgnores(['.next/**','.next-test/**','.cache/**','artifacts/**','node_modules/**','legacy-static-site/**','legacy-nextjs-site/**'])]);
