import type { IncomingMessage, ServerResponse } from 'node:http'

export interface ShieldnetOptions {
  /** where the panel lives (default "/shieldnet") */
  path?: string
  /** default: the SHIELDNET_PASSWORD environment variable; the panel is off below 12 characters */
  password?: string
  /** refuse only what no real visitor sends: probes for secret files, attack tools, floods (default false: only watch) */
  guard?: boolean
  /** refuse everything that looks like an attack (default false) */
  block?: boolean
  /** keep the history in this file, so a restart does not clear it; under PM2 or cluster each process adds its number to the name */
  file?: string
  /** how often to save the file, in milliseconds (default 10000) */
  saveEvery?: number
  /** where alerts are posted, e.g. a Slack or Discord webhook. A secret: prefer the SHIELDNET_ALERT_URL environment variable */
  alert?: string
  /** the app's name in alerts (default: SHIELDNET_NAME, else the server's name) */
  name?: string
  /** for a ShieldNet that stands in front of the app: resolves to whether the app is up */
  check?: () => Promise<boolean>
  /** shieldnetFetch only: how to read the visitor's address on your platform */
  ip?: (request: Request, ...rest: any[]) => string | null | undefined
  /** true behind one proxy or load balancer, so visitors are told apart */
  trustProxy?: boolean
  /** flag (with block: refuse) a visitor above this many requests a minute */
  maxPerMinute?: number
}
export function shieldnet(options?: ShieldnetOptions): (req: IncomingMessage, res: ServerResponse, next: (err?: any) => void) => void
export function shieldnetFetch<A extends any[]>(handler: (request: Request, ...rest: A) => Response | Promise<Response>, options?: ShieldnetOptions): (request: Request, ...rest: A) => Promise<Response>
