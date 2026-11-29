#!/usr/bin/env node
/**
 * `npm run dev` na raiz: sobe API (3010) e web (5183) juntas, com a saída de cada uma prefixada.
 *
 * Sem dependência nova (nada de `concurrently`): só `child_process` do Node. Se um dos dois
 * processos terminar, o outro é encerrado também — meio ambiente de pé engana mais do que nenhum.
 */
import { spawn, spawnSync } from 'node:child_process'

const isWindows = process.platform === 'win32'

const services = [
  { name: 'api', color: '\x1b[36m', command: 'npm run dev --workspace=api' },
  { name: 'web', color: '\x1b[35m', command: 'npm run dev --workspace=web' },
]

const children = []
let shuttingDown = false

function prefixLines(name, color, stream, target) {
  let buffer = ''
  stream.setEncoding('utf8')
  stream.on('data', (chunk) => {
    buffer += chunk
    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''
    for (const line of lines) target.write(`${color}[${name}]\x1b[0m ${line}\n`)
  })
  stream.on('end', () => {
    if (buffer) target.write(`${color}[${name}]\x1b[0m ${buffer}\n`)
  })
}

function killTree(child) {
  if (child.exitCode !== null || child.pid === undefined) return
  if (isWindows) {
    // `shell: true` no Windows cria um cmd.exe; matar só ele deixaria node/vite órfãos.
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  }
}

function shutdown(code) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) killTree(child)
  process.exitCode = code
}

for (const service of services) {
  const child = spawn(service.command, {
    shell: true,
    detached: !isWindows,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: process.env.FORCE_COLOR ?? '1' },
  })
  prefixLines(service.name, service.color, child.stdout, process.stdout)
  prefixLines(service.name, service.color, child.stderr, process.stderr)
  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      console.error(`[dev] ${service.name} terminou (${signal ?? `código ${code}`}); encerrando o resto.`)
      // No Windows um processo morto à força devolve 4294967295; normaliza para 1.
      shutdown(code !== null && code > 0 && code < 256 ? code : 1)
    }
  })
  children.push(child)
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => shutdown(0))
}
