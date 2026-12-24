// ShieldNet for apps in any language (Python, PHP, Ruby, Go, a folder of static files with its own server).
// It stands in front of the app on this computer and passes every request on.
//   PORT=8080 node shieldnet-proxy.mjs 8000        // visitors use 8080, the app listens on 127.0.0.1:8000
// Settings come from the environment: SHIELDNET_PASSWORD, and optionally SHIELDNET_GUARD=1,
// SHIELDNET_TRUST_PROXY=1, SHIELDNET_FILE and SHIELDNET_ALERT_URL. Part of ShieldVault (MIT).
import { createServer, request, ServerResponse } from 'node:http'
import { connect } from 'node:net'
import { shieldnet } from './shieldnet.mjs'

const { PORT = '8080', SHIELDNET_GUARD, SHIELDNET_TRUST_PROXY, SHIELDNET_FILE } = process.env
const app = Number(process.argv[2])
if (!Number.isInteger(app) || app < 1 || app > 65535 || app === Number(PORT)) {
  console.error('Usage: PORT=8080 node shieldnet-proxy.mjs <port of your app>')
  process.exit(1)
}
const trustProxy = SHIELDNET_TRUST_PROXY === '1'
/** Does the app accept connections? Asked every few seconds, so a stopped app is noticed without visitors. */
const check = () => new Promise(done => {
  const s = connect({ port: app, host: '127.0.0.1', timeout: 3000 })
  const end = ok => { s.destroy(); done(ok) }
  s.on('connect', () => end(true)); s.on('error', () => end(false)); s.on('timeout', () => end(false))
})
const net = shieldnet({ guard: SHIELDNET_GUARD === '1', trustProxy, file: SHIELDNET_FILE, check })

/** The visitor's headers, with who they are and how they came. Claims from an unknown sender are replaced. */
function headersFor(req) {
  const h = req.headers, peer = req.socket.remoteAddress ?? ''
  return {
    ...h,
    'x-forwarded-for': trustProxy && h['x-forwarded-for'] ? `${h['x-forwarded-for']}, ${peer}` : peer,
    'x-forwarded-proto': (trustProxy && h['x-forwarded-proto']) || 'http',
    'x-forwarded-host': (trustProxy && h['x-forwarded-host']) || h.host || '',
  }
}

/** Passes one request on to the app. `switched` runs when the app agrees to a WebSocket. */
function pass(req, res, switched) {
  const up = request({ host: '127.0.0.1', port: app, method: req.method, path: req.url, headers: headersFor(req) }, answer => {
    res.writeHead(answer.statusCode, answer.statusMessage, answer.headers)
    answer.on('error', () => res.destroy())
    answer.pipe(res)
  })
  up.on('error', () => {
    if (res.headersSent) return res.destroy()
    res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('The app is not answering. Try again in a moment.')
  })
  res.on('close', () => up.destroy())
  if (!switched) return req.pipe(up)
  up.on('upgrade', switched)
  up.end()
}
const server = createServer((req, res) => net(req, res, () => pass(req, res)))

// WebSockets. The first request is checked and logged like any other, and the line opens only when the app agrees:
// otherwise one extra header would lead around the guard.
server.on('upgrade', (req, socket, head) => {
  const res = new ServerResponse(req)
  res.shouldKeepAlive = false
  res.assignSocket(socket)
  res.on('finish', () => socket.end())
  socket.on('error', () => socket.destroy())
  net(req, res, () => pass(req, res, (answer, up, first) => {
    const end = () => { up.destroy(); socket.destroy(); res.emit('close') }
    for (const s of [up, socket]) { s.on('error', end); s.on('close', end) }
    res.writeHead(101, answer.statusMessage, answer.headers)
    res.flushHeaders()
    res.detachSocket(socket)
    socket.write(first); up.write(head)
    up.pipe(socket).pipe(up)
  }))
})
server.listen(Number(PORT), () => console.log(`[shieldnet] watching port ${PORT}, app on 127.0.0.1:${app}`))
