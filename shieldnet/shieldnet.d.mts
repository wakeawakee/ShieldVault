import type { IncomingMessage, ServerResponse } from 'node:http'

export interface ShieldnetOptions {
  /** where the panel lives (default "/shieldnet") */
  path?: string
  /** default: the SHIELDNET_PASSWORD environment variable; the panel is off below 12 characters */
  password?: string
  /** refuse requests that look like attacks (default false: only watch) */
  block?: boolean
  /** true behind one proxy or load balancer, so visitors are told apart */
  trustProxy?: boolean
  /** flag (with block: refuse) a visitor above this many requests a minute */
  maxPerMinute?: number
}
export function shieldnet(options?: ShieldnetOptions): (req: IncomingMessage, res: ServerResponse, next: (err?: any) => void) => void
export function shieldnetFetch<A extends any[]>(handler: (request: Request, ...rest: A) => Response | Promise<Response>, options?: ShieldnetOptions): (request: Request, ...rest: A) => Promise<Response>
