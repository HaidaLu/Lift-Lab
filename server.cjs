const http = require('node:http'),
  fs = require('node:fs'),
  path = require('node:path')
const root = path.join(__dirname, 'dist')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain',
}
const server = http.createServer((req, res) => {
  const name = req.url.split('?')[0]
  const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name))
  if (
    !file.startsWith(root + path.sep) ||
    !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
if (require.main === module)
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
    console.log('http://127.0.0.1:' + server.address().port),
  )
module.exports = server
