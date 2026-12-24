// ShieldNet for any Node web app, without touching its code: Next.js, Fastify, Koa, Nuxt, SvelteKit, NestJS...
//   node --import ./shieldnet-auto.mjs server.js
// Settings come from the environment: SHIELDNET_PASSWORD, and optionally SHIELDNET_GUARD=1,
// SHIELDNET_TRUST_PROXY=1, SHIELDNET_FILE and SHIELDNET_ALERT_URL. Part of ShieldVault (MIT).
import http from 'node:http'
import https from 'node:https'
import { shieldnet } from './shieldnet.mjs'

const { SHIELDNET_GUARD, SHIELDNET_TRUST_PROXY, SHIELDNET_FILE } = process.env
let net // made on the first request, so helper processes that serve nothing stay untouched

for (const { Server } of [http, https]) {
  const emit = Server.prototype.emit
  Server.prototype.emit = function (type, ...args) {
    if (type !== 'request') return emit.call(this, type, ...args)
    net ??= shieldnet({ guard: SHIELDNET_GUARD === '1', trustProxy: SHIELDNET_TRUST_PROXY === '1', file: SHIELDNET_FILE })
    net(args[0], args[1], () => emit.call(this, type, ...args))
    return true
  }
}
