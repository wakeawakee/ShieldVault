// Types for shieldnet-edge.mjs
import type { ShieldnetOptions } from './shieldnet.mjs'

type Options = Pick<ShieldnetOptions, 'guard' | 'block' | 'maxPerMinute'> & {
  /** the name of this site in the hub, e.g. "my-shop"; each has a panel of its own. Default: its address */
  site?: string
}
type Answer = Response | null | undefined | void

export function signature(password: string): string
export function shieldnetVercel(options?: Options, then?: (request: any, context: any) => Answer | Promise<Answer>): (request: any, context?: any) => Promise<Response>
export function shieldnetErrors(options: { site: string }): (err: unknown, request: any, context?: any) => Promise<void>
export function shieldnetNetlify(options?: Options): (request: Request, context: any) => Promise<Response>
export function shieldnetPages(options?: Options): (context: any) => Promise<Response>
