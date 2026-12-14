// Copy a clean distribution into an existing local Git checkout without replacing files.
const fs = require('node:fs'),
  path = require('node:path')
const source = path.resolve(__dirname, '..')
const target = fs.realpathSync(process.argv[2] || process.cwd())
if (target === source || !fs.existsSync(path.join(target, '.git')))
  throw Error('Run from the root of your existing Git checkout.')
const list = [
  '.editorconfig',
  '.gitignore',
  '.prettierrc',
  '.github',
  'README.md',
  'dist',
  'specs',
  'tests',
  'package.json',
  'package-lock.json',
  'server.cjs',
  'scripts',
]
const conflicts = []
function walk(file) {
  const stat = fs.lstatSync(path.join(source, file))
  if (stat.isSymbolicLink()) throw Error('Unexpected symlink in source')
  const exists = fs.lstatSync(path.join(target, file), { throwIfNoEntry: false })
  if (stat.isDirectory()) {
    if (exists && !exists.isDirectory()) throw Error('Directory conflict: ' + file)
    for (const name of fs.readdirSync(path.join(source, file))) walk(path.join(file, name))
  } else {
    const out = path.join(target, file)
    if (exists) {
      if (exists.isFile() && fs.readFileSync(out).equals(fs.readFileSync(path.join(source, file))))
        return
      conflicts.push(file)
      return
    }
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.copyFileSync(path.join(source, file), out, fs.constants.COPYFILE_EXCL)
  }
}
for (const name of list) walk(name)
console.log('Copied missing files into', target)
if (conflicts.length) {
  console.warn('Kept existing files. Compare and merge manually:', conflicts)
  process.exitCode = 2
}
