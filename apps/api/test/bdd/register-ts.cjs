'use strict'
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

/*
 * Transpila .ts com o compilador TypeScript (não com tsx/esbuild): o Nest resolve injeção de
 * dependência por `design:paramtypes`, que só existe com `emitDecoratorMetadata` — e o esbuild
 * não emite metadata. Com tsx o `ConfigService` chegava `undefined` ao `MinioPublicStorageService`
 * e o BeforeAll morria antes do primeiro cenário.
 */
const compilerOptions = {
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2021,
  experimentalDecorators: true,
  emitDecoratorMetadata: true,
  esModuleInterop: true,
  allowSyntheticDefaultImports: true,
  inlineSourceMap: true,
}

require.extensions['.ts'] = function compileTs(module, filename) {
  const source = fs.readFileSync(filename, 'utf8')
  const { outputText } = ts.transpileModule(source, { compilerOptions, fileName: filename })
  module._compile(outputText, filename)
}

try {
  const dotenv = require('dotenv')
  // Um único load: cwd deve ser apps/api ao correr `npm run test:bdd`
  dotenv.config({ path: path.resolve(process.cwd(), '.env') })
} catch {
  /* sem dotenv */
}
