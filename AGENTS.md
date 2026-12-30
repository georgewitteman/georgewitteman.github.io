# Agent guidance

This repo is a handful of small static tools. Keep it that way.

## Goal: zero maintenance, timeless

The site must keep working for years with nobody touching it. That means
no updates, no security patches, and no new vulnerabilities appearing while
it sits unmaintained. Every change should be judged against that.

## Rules

- **Static files only.** Plain `.html` files with inline CSS and JS, plus
  data files. They must work when served from any static host (GitHub Pages,
  S3, a local folder, etc.).
- **No build step.** No bundlers, transpilers, package managers, or
  `package.json`. What's in the repo is exactly what gets served.
- **No dependencies.** No npm packages, CDN scripts, web fonts, or frameworks.
  Anything that can go away, break, or need patching does not belong here.
- **Only use Baseline "widely available" web features.** Check MDN's
  Baseline badge; "newly available" is not enough, since older devices that
  never update won't have it. The only exception is `Temporal`. Keyboard hints
  that other browsers ignore are also fine, like `autocapitalize` and
  `autocorrect`, and so are extras a page works without, like
  `navigator.connection`, if it says when they're missing. Otherwise, don't use
  features that are experimental, non-standard, or deprecated (or likely to
  be). Never use `var`; use `const`/`let`.
- **Use `Temporal` for dates and times**, never `Date`. Don't add fallbacks
  for browsers without it.
- **Use as few external services as possible.** Each one is something that
  can disappear. If a page needs one, make it fail gracefully, and check that
  its terms of service allow it.
- **Never put untrusted data into HTML.** Write anything from user input,
  APIs, or data files with `textContent`, never `innerHTML`,
  `insertAdjacentHTML`, `document.write`, or `eval`. This is the site's main
  defense against script injection, so headers or CSP aren't needed.
- **Keep it minimal.** Small diffs, few files, no abstractions or features
  nobody asked for. Use relative links so the site works under any path.
- **CSS has to survive browsers changing their default styles.** Styling for
  looks is fine when the page draws the thing itself, like text, spacing, and
  layout.
- **Leave how form controls look to the browser.** They'll differ between
  browsers, and that's fine. Only set their font, width, and spacing. Never set
  their border, background, or `appearance`, which turns off the browser's own
  drawing and needs fixes for each browser that later break.
- **Every tool has the same basic CSS.** Each tool's CSS starts with the same
  rules, up to `.warning`. Change them in every tool at once, and put anything
  only one tool needs after them.
- **Use a `<select>` for a fixed set of choices**, like time zones. Suggestions
  (`<datalist>`) are awkward on iPhones, so they're only for fields that accept
  other text too.
- **Dark mode comes from the browser.** Each page has the `color-scheme`
  meta tag. Only colors the page sets itself need `light-dark()`.
- **Errors are red and warnings are orange.** A warning is for when the page
  still gives an answer, but changed or assumed something.
- **Keep accessibility simple.** Native elements, a label on every control,
  readable contrast, and `role="status"` on short messages that appear or
  change. Nothing more elaborate.
- **Give every text input the right phone keyboard.** Set `inputmode` (or
  `type`), `autocapitalize`, `autocorrect`, and `spellcheck` to suit what's
  typed, so names, links, and codes aren't capitalized or corrected.
- **Every page stands alone.** No page loads, frames, or calls code from
  another page. The only exceptions are each tool's data files and the two
  `sw.js` files, since a service worker can't be inline.
- **Give every tool examples.** Show a couple, and put the rest in a closed
  "More examples" section, covering edge cases and invalid input. Use links if
  the input goes in the address, or buttons that fill in the page if it doesn't.
- **No tests or test pages.** The examples are the test cases: add one for each
  edge case fixed, and check each change by hand (below).
  `clean-link/` site rules list made-up examples (a link, then `→` what
  it becomes) in their comments; add or update them with the rule.
- **Use made-up examples.** Links, IDs, names, and emails a user pastes stay
  out of commits, code, and docs. Use invented ones like `example.com`.

## Checking a change

- Serve the repo with `python3 -m http.server` and open the changed page
  from there. Pages that `fetch` their data files don't work from `file://`.
- The browsers that matter most are Safari on iPhone and Chrome on desktop,
  so test in both WebKit and Chromium.
- Click through the page's examples, try a few made-up inputs of your own, and
  check that the page shows no errors.
- For `clean-link/`, run every site rule example, not just the changed one.
- Agents without a screen can do this with headless Chromium (Playwright)
  and WebKitGTK (Ubuntu's `webkit2gtk-driver`), from a script kept outside
  the repo. Stand in for external services that aren't reachable from the
  sandbox.

## Code style

Optimize for readability over brevity.

- Always use `{}` for `if`, loops, etc., even for one-line bodies.
- Never put `return`, `continue`, or `throw` on the same line as its `if`.
- Use descriptive names (`address`, `prefixLength`), not `s`, `p`, `n`.
  `i` is fine for a plain index loop.
- Prefer early returns and `async`/`await` over nesting and `.then` chains.
- Leave a blank line between unrelated blocks.
- HTML: two-space indent, `<head>` and `<body>` indented inside `<html>`,
  no self-closing slash on void elements (`<meta>`, not `<meta />`), and
  every form control has a label (`aria-label` is fine).
- Workflows: no third-party actions (not even `actions/checkout`), just
  shell commands, so there's no action version to keep updated.

## Comments

Write for someone returning after years away. The test for each comment:
would a reader be confused, or break something, without it?

- Say why, when the code can't: a reason, a gotcha, or why the obvious
  approach would be wrong. Try a clearer name first.
- Explain dense syntax and rarely used APIs in plain words, with a small
  example if it helps. Explain the notation rather than each value.
- When code follows a published standard, name the document and section.
- In a longer script, put a line above each main step.
- Only describe the code directly below. Leave out what goes stale: other
  files or code, history, dates, versions, measurements, and values the
  code already shows.
- When changing code, reread its comments and fix or delete them in the same
  commit. Run any example shown in a comment.
- Put each comment on its own lines above the code, as short as clarity
  allows. None at the top of files: why a file exists goes in the commit
  that adds it.

## Keeping this file current

Update this file as part of your change, without being asked, whenever:

- the user states a preference or rule that should apply to future work, or
- a change makes something here wrong (layout, files, workflows).

Keep it short and easy to scan:

- Edit or replace existing lines rather than appending. Remove anything
  outdated or redundant.
- Leave out anything an agent learns by reading the code, like what a page
  does. Write down decisions and gotchas the code can't show.
- One idea per bullet, no history or changelogs. Put it in the right section.
- This is the only guidance file. Claude Code reads it when there's no
  `CLAUDE.md`, so don't add one (or any other tool-specific copy).

## Layout

- Each tool lives in its own folder as `<tool>/index.html`, with its data
  files beside it, so URLs are `/<tool>/` on any host. Link new tools from
  `index.html`.
- `sw.js`: opens the home page offline. With a connection, the page should load
  as if it weren't there, so it only steps in when loading fails. It's sent
  every tool's requests too, and must leave them alone.
- `favicon.ico` and `apple-touch-icon.png`: browsers find `favicon.ico` at
  the site root by themselves, so pages don't link to it. Only the home page
  links the iOS icon, since that's the page that gets bookmarked.
- External services, each of which must fail gracefully: `icanhazip.com`
  (iCloud and IP pages), `cloudflare-dns.com` (iCloud page), the DNS page's
  example DoH servers (default `cloudflare-dns.com`),
  `mask-api.icloud.com` (ranges workflow), and the network page's checks,
  latency endpoints, and `speed.cloudflare.com` (what Cloudflare's own
  open-source speed test uses). The DNS and IP pages' WHOIS links
  (`bgp.he.net`), the flight page's status link (a Google search), the
  decoder's `jwt.io` link, and the network page's other sites and sign-in link
  (`captive.apple.com`) are only links, never fetched.
- `flight-calendar/airports.json`: a one-time snapshot of `mwgg/Airports`
  (MIT, notice in `NOTICE.txt`), never refreshed, with some wrong time zones
  near borders corrected. `airlines.json` is a short
  handwritten list of major airlines, and the page has one of busy airports to
  suggest. The page still accepts any airline text or airport code, and any
  airport's time zone can be chosen.
- `flight-calendar/`: the `.ics` uses `TZID` times with a `VTIMEZONE`
  generated from `Temporal` for each zone, so no zone rules are bundled. The
  second of a repeated time is in UTC, since `TZID` can't say it. The
  departure airport gets Apple's structured location so Calendar links it to
  Maps. It's undocumented: leave out `X-ADDRESS`, which breaks the link.
- `icloud-private-relay/ranges.csv`: Apple's list, saved as-is (fields may
  be quoted). The daily workflow rejects downloads that don't look like the
  usual list; if it stops, the page keeps working with older data.
- `icloud-private-relay/ranges-updated.txt`: date of the last refresh,
  rewritten when the list changes and at least weekly. The page shows it and
  warns past 30 days. Not `Last-Modified`, which GitHub Pages sets to the
  last deploy.
- `icloud-private-relay/`: the visitor's hostnames come from Cloudflare's
  DoH JSON API (`application/dns-json`), on purpose, unlike `dns/`.
- `clean-link/`: the goal is the site's own canonical link minus tracking,
  not the shortest link that works. Use a form the site itself gives out
  (address bar or share button), not one that only works by redirecting,
  like `gmail.com` for Gmail.
- `clean-link/`: everything pasted is the link. Don't look for a link inside
  other text, which can pick the wrong one.
- `clean-link/`: a site rule that doesn't recognize a link's format leaves
  it alone instead of guessing, so when a site changes its links they stop
  being cleaned rather than break. The link to clean can be passed as
  `#<link>`, never `?`, so it doesn't reach the server. The page never
  writes links into the address, so they stay out of browser history.
- `decode/`, `text/`, `qr/`: what's pasted can be secret, so it never goes in the
  address, where it would reach the server and browser history.
- `decode/`: JWT signatures aren't checked, on purpose. It takes a lot of
  code, and wrongly calling a forged token valid is worse than no answer.
- `text/`: only reports facts the browser knows from Unicode. Don't add lists
  of suspicious or named characters, which would never be complete.
- `ip/`, `time/`, `when/`, `cron/`: the form is a plain GET, so the browser
  handles the address and history.
- `ip/`: the special ranges rarely change, and an outdated list only affects
  the "Type" line.
- `dns/`: queries are standard DNS-over-HTTPS (RFC 8484 binary messages),
  not Google's or Cloudflare's JSON APIs, so any DoH server works. It uses
  one server at a time, chosen in the page or with `?server=`.
- `dns/`: `?q=` is short because it's typed by hand; `?server=` is spelled
  out because the page sets it. Each lookup of a new name or server pushes
  a history entry, like a search page, except from an empty page, so Back
  never lands on an empty form.
- `network/`: `sw.js` keeps a copy so the page opens right away, even offline,
  and the page offers to reload when the server has a newer one. It only
  answers for loading the page. Don't let it handle the page's tests, which
  must reach the network.
- `network/`: don't test Google DNS at `https://8.8.8.8`. Google's terms only
  allow the ways of reaching it that its documentation describes. They also
  ask for the page's privacy note.
- `network/`: the speed tests only run from their buttons, since they use
  a lot of data.
- `network/`: requests have no timeout, on purpose, so a very slow connection
  shows how slow it is. Past 5 seconds the page says it's probably down or too
  slow and gives its verdict without them, but keeps waiting. Anything that
  waits on a request has to show that it's waiting and be stoppable.
