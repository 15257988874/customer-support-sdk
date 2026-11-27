import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const required = [
  'packages/contracts/package.json',
  'packages/core/package.json',
  'packages/mock-adapter/package.json',
  'apps/demo/package.json',
]

const missing = required.filter((relativePath) => !existsSync(resolve(root, relativePath)))
if (missing.length > 0) {
  console.error(`Missing workspace packages:\n${missing.join('\n')}`)
  process.exit(1)
}

const rootPackage = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
if (!Array.isArray(rootPackage.workspaces) || rootPackage.workspaces.length === 0) {
  console.error('Root package.json must define npm workspaces.')
  process.exit(1)
}

console.log('Workspace structure is valid.')
