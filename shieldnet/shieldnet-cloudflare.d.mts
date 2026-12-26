// Types for shieldnet-cloudflare.mjs
import type { ShieldnetOptions } from './shieldnet.mjs'

type App = (request: Request, env: any, ctx: any) => Response | Promise<Response>

export function shieldnetCloudflare(app: App, options?: ShieldnetOptions | ((env: any) => ShieldnetOptions)): {
  ShieldNet: new (state: any, env: any) => { fetch(request: Request): Promise<Response> }
  fetch: (request: Request, env: any, ctx: any) => Promise<Response>
}
