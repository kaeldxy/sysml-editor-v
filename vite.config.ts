import { defineConfig } from 'vite'
import importMetaUrlPlugin from '@codingame/esbuild-import-meta-url-plugin'

export default defineConfig(({ command }) => ({
	define: {
		process: { platform: 'browser' }
	},
	optimizeDeps: {
		include: ['vscode-textmate', 'vscode-oniguruma', '@vscode/vscode-languagedetection'],
		esbuildOptions: {
			plugins: [importMetaUrlPlugin]
		}
	},
	worker: {
		format: 'es'
	},
	server: {
		host: '0.0.0.0',
		port: 8083,
		open: true
	},
	preview: {
		host: '0.0.0.0',
		port: 8081,
		open: true
	}
}))
