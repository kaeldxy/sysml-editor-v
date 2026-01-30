import { LogLevel } from '@codingame/monaco-vscode-api'
import { MonacoVscodeApiConfig, MonacoVscodeApiWrapper } from 'monaco-languageclient/vscodeApiWrapper'
import { configureDefaultWorkerFactory } from 'monaco-languageclient/workerFactory'
import { LanguageClientConfig, LanguageClientWrapper } from 'monaco-languageclient/lcwrapper'
import { EditorApp, EditorAppConfig } from 'monaco-languageclient/editorApp'

import langConfg from './configs/language-configuration.json?raw'
import sysmlGrammer from './configs/syntaxes/sysml.tmLanguage.json?raw'
import sysmlMdGrammer from './configs/syntaxes/sysml.md.tmLanguage.json?raw'
import kermlGrammer from './configs/syntaxes/kerml.tmLanguage.json?raw'
import kermlMdGrammer from './configs/syntaxes/kerml.md.tmLanguage.json?raw'
import k1 from './Base.kerml?raw'

const filesOrContents = new Map<string, string | URL>()
filesOrContents.set('/language-configuration.json', langConfg)
filesOrContents.set('/sysml.tmLanguage.json', sysmlGrammer)
filesOrContents.set('/sysml.md.tmLanguage.json', sysmlMdGrammer)
filesOrContents.set('/kerml.tmLanguage.json', kermlGrammer)
filesOrContents.set('/kerml.md.tmLanguage.json', kermlMdGrammer)

export function getvscodeApiConfig(): MonacoVscodeApiConfig {
	const htmlContainer = document.createElement('div')
	return {
		$type: 'extended',
		viewsConfig: {
			$type: 'EditorService',
			htmlContainer
		},
		advanced: {
			enforceSemanticHighlighting: true
		},
		logLevel: LogLevel.Debug,
		userConfiguration: {
			json: JSON.stringify({
				// 'workbench.colorTheme': 'Default Dark Modern',
				'editor.guides.bracketPairsHorizontal': 'active',
				'editor.wordBasedSuggestions': 'off',
				'editor.experimental.asyncTokenization': true,
				'syside.editor.logStatistics': false
			})
		},
		monacoWorkerFactory: configureDefaultWorkerFactory,
		extensions: [
			{
				config: {
					name: 'sysml-extenstion',
					version: '0.0.0',
					engines: {
						vscode: '*'
					},
					publisher: 'art',
					contributes: {
						languages: [
							{
								id: 'kerml',
								aliases: ['KerML'],
								extensions: ['.kerml'],
								configuration: './language-configuration.json'
							},
							{
								id: 'sysml',
								aliases: ['SysML'],
								extensions: ['.sysml'],
								configuration: './language-configuration.json'
							}
						],
						grammars: [
							{
								language: 'kerml',
								scopeName: 'source.kerml',
								path: './kerml.tmLanguage.json'
							},
							{
								language: 'sysml',
								scopeName: 'source.sysml',
								path: './sysml.tmLanguage.json'
							},
							{
								path: './sysml.md.tmLanguage.json',
								scopeName: 'markdown.sysml.codeblock',
								injectTo: ['text.html.markdown'],
								embeddedLanguages: {
									'meta.embedded.block.sysml': 'sysml'
								}
							},
							{
								path: './kerml.md.tmLanguage.json',
								scopeName: 'markdown.kerml.codeblock',
								injectTo: ['text.html.markdown'],
								embeddedLanguages: {
									'meta.embedded.block.kerml': 'kerml'
								}
							}
						],
						semanticTokenTypes: [
							{
								id: 'annotation',
								superType: 'relationship',
								description: 'Annotation'
							},
							{
								id: 'annotationBody',
								superType: 'string',
								description: 'Annotation body'
							},
							{
								id: 'relationship',
								superType: 'modifier',
								description: 'Relationship element'
							},
							{
								id: 'metaclass',
								superType: 'struct',
								description: 'Metaclass element'
							}
						]
					}
				},
				filesOrContents
			}
		]
	}
}

export function getClientConfig(): LanguageClientConfig {
	return {
		languageId: 'sysml-kerml',
		clientOptions: {
			documentSelector: ['sysml', 'kerml']
		},
		connection: {
			options: {
				$type: 'WorkerDirect',
				worker: new Worker(new URL('./worker/sysml-lsp.js', import.meta.url), { type: 'module' })
			}
		}
	}
}

async function initStart() {
	await new MonacoVscodeApiWrapper(getvscodeApiConfig()).start()
	await new LanguageClientWrapper(getClientConfig()).start()

	const editorAppConfig: EditorAppConfig = {
		codeResources: { modified: { text: k1, uri: '/workspace/base.kerml' } },
		languageDef: {
			languageExtensionConfig: {
				id: 'sysml-kerml',
				extensions: ['.kerml']
			}
		}
	}
	const editor = new EditorApp(editorAppConfig)
	editor.start(document.getElementById('editor')!)
}

initStart();