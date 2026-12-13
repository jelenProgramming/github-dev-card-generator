import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

//vite compiles the jsx, so node can render the real component without a browser
const vite = await createServer({
  appType: 'custom',
  logLevel: 'silent',
  server: { middlewareMode: true },
})
const { default: ProfileCard } = await vite.ssrLoadModule('/src/components/ProfileCard.jsx')
after(() => vite.close())

function render_card(lang, joined) {
  const user = { login: 'ana', html_url: '', avatar_url: '', created_at: '2015-03-10T12:00:00Z' }
  return renderToStaticMarkup(createElement(ProfileCard, { user, lang, t: { joined } }))
}

test('join date is formatted in the UI language', () => {
  assert.match(render_card('en', 'joined'), /joined Mar 2015/)
  assert.match(render_card('de', 'dabei seit'), /dabei seit März 2015/)
  assert.match(render_card('sl', 'član od'), /član od mar\. 2015/) //used to say "Mar 2015"
})
