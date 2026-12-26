// ShieldNet for a page on a host that runs no code, such as GitHub Pages without a domain: tells your hub that the page
// was opened, how fast it was, and which errors happened. No cookies, nothing about the visitor is stored here.
// <script defer src="/blog/shieldnet-page.js" data-hub="https://shieldnet-hub.me.workers.dev" data-site="me.github.io/blog"></script>
{
  const { hub, site } = document.currentScript.dataset
  let left = 5 // errors told per page
  const send = more => navigator.sendBeacon(`${hub}/seen`, JSON.stringify({ site, path: location.pathname, ...more }))
  const fault = (err, file, line) => { if (left-- > 0) send({ fault: `${err?.name ?? 'Error'}${file ? ` at ${file.split(/[/?#]/).filter(Boolean).pop()}:${line}` : ''}`.replace(/[^\w.:@ -]/g, '').slice(0, 80) }) }
  addEventListener('error', e => { if (e.error) fault(e.error, e.filename, e.lineno) })
  addEventListener('unhandledrejection', e => fault(e.reason))
  addEventListener('load', () => {
    const n = performance.getEntriesByType('navigation')[0]
    send({ code: n?.responseStatus || 200, ms: n ? n.responseEnd - n.startTime : null })
  })
}
