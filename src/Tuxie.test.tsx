import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import css from './index.css?raw'
import { Tuxie } from './Tuxie'

/** The app's own drawing and colours as one standalone file, waving, for the icons and the link preview. */
function standalone(): string {
  const vars = new Map([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]))
  const paint = [...css.matchAll(/^(\.tx-[^{]*)\{([^}]*)\}/gm)]
    .map(([, selector, body]) => [selector.trim(), body.split(';').filter((d) => /^\s*(fill|stroke[\w-]*|opacity):/.test(d)).join(';').trim()])
    .filter(([, body]) => body)
    .map(([selector, body]) => `${selector}{${body.replace(/var\((--[\w-]+)\)/g, (_, v: string) => vars.get(v) ?? 'red')}}`)
    .join('')
  return `${renderToStaticMarkup(<Tuxie mood="happy" size={120} />)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace('viewBox="0 0 120 120"', 'viewBox="-2 -6 126 126"') // room for the hair curl and the raised flipper
    .replace('<g class="tx-body">', `<style>${paint}</style><g class="tx-body">`)
    .replace('class="tx-wing tx-wing-r"', 'class="tx-wing tx-wing-r" transform="rotate(-116 90 66)"')}\n`
}

describe('Tuxie', () => {
  it('looks the same on the app icon and link preview as in the app (after a change: npx vitest run -u, then render.sh)', async () => {
    const svg = standalone()
    expect(svg).not.toContain('var(')
    expect(svg).toContain('.tx-coat')
    expect(svg).toContain('viewBox="-2')
    expect(svg).toContain('rotate(-116 90 66)')
    await expect(svg).toMatchFileSnapshot('../scripts/share-images/tuxie.svg')
  })
})
