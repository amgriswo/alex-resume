import { useEffect } from 'react'

/**
 * Honeypot — renders hidden elements that legitimate users never interact with.
 * If any of these are triggered, it's a bot or scraper.
 *
 * Three layers:
 * 1. CSS-hidden anchor tag (fetches /api/honeypot when followed)
 * 2. Invisible form field (bots often auto-fill)
 * 3. JavaScript fetch to a beacon URL after a suspiciously fast page load
 */
export default function Honeypot() {
  useEffect(() => {
    // If the page has been "read" in under 500ms, flag it
    const loadTime = performance.now()
    if (loadTime < 500) {
      fetch('/api/honeypot?ref=fast-load&ms=' + Math.floor(loadTime), {
        method: 'GET',
        keepalive: true,
      }).catch(() => {})
    }

    // Plant a fake API endpoint in a JS comment in the DOM — bots that parse JS will hit it
    const comment = document.createComment(' API: /api/honeypot?ref=js-comment ')
    document.body.appendChild(comment)
  }, [])

  return (
    <>
      {/* Hidden form — bots auto-fill inputs named "email", "name", etc. */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          width: 0,
          height: 0,
          overflow: 'hidden',
          visibility: 'hidden',
          opacity: 0,
          pointerEvents: 'none',
        }}
        tabIndex={-1}
      >
        <form
          action="/api/honeypot"
          method="get"
          onSubmit={(e) => e.preventDefault()}
        >
          <input type="text" name="name" defaultValue="" tabIndex={-1} autoComplete="off" />
          <input type="email" name="email" defaultValue="" tabIndex={-1} autoComplete="off" />
          <input type="tel" name="phone" defaultValue="" tabIndex={-1} autoComplete="off" />
          <input type="submit" value="Submit" tabIndex={-1} />
        </form>
        {/* Extra trap links — CSS prevents real users from seeing/clicking these */}
        <a href="/api/honeypot?ref=hidden-link-1" tabIndex={-1}>Contact</a>
        <a href="/api/honeypot?ref=hidden-link-2" tabIndex={-1}>Resume PDF</a>
        <a href="/api/honeypot?ref=hidden-link-3" tabIndex={-1}>Download</a>
      </div>
    </>
  )
}
