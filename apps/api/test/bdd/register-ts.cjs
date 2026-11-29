'use strict'
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

/*
 * Hook de require para .ts com o compilador do TypeScript (transpileModule).
 *
 * Não usamos `tsx` aqui: ele transpila com esbuild, que NÃO emite `emitDecoratorMetadata`.
 * Sem `design:paramtypes`, a injeção de dependência do Nest recebe `undefined` em construtores
 * como `constructor(private readonly config: ConfigService)` e o `BeforeAll` morre ao compilar o
 * TestingModule. O TypeScript emite os metadados a partir de apps/api/tsconfig.json.
 */
const apiRoot = path.resolve(__dirname, '..', '..')
const configPath = path.join(apiRoot, 'tsconfig.json')
const { config } = ts.readConfigFile(configPath, ts.sys.readFile)
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, apiRoot)

const compilerOptions = {
  ...options,
  module: ts.ModuleKind.CommonJS,
  sourceMap: false,
  inlineSourceMap: true,
  inlineSources: true,
  declaration: false,
  incremental: false,
}

require.extensions['.ts'] = function compileTs(module, filename) {
  const source = fs.readFileSync(filename, 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions, fileName: filename })
  module._compile(outputText, filename)
}

try {
  const dotenv = require('dotenv')
  // Não sobrescreve variáveis já definidas: no CI DATABASE_URL vem do ambiente do job.
  // Um único load: cwd deve ser apps/api ao correr `npm run test:bdd`.
  dotenv.config({ path: path.resolve(process.cwd(), '.env') })
} catch {
  /* sem dotenv */
}
