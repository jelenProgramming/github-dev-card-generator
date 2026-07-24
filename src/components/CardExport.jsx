import { useState } from 'react'
import { toPng } from 'html-to-image'
import { Download, Copy, Check } from 'lucide-react'

// Renders the referenced DOM node to a PNG, either triggering a download or
// copying it to the clipboard. `cardRef` should point at the container that
// wraps the profile card + stats + language bars + repo grid.
export default function CardExport({ cardRef, username, t }) {
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  async function renderPng() {
    const node = cardRef.current
    if (!node) return null
    // Pull the page background so the exported PNG isn't transparent.
    const bg = getComputedStyle(document.body).backgroundColor
    return toPng(node, { backgroundColor: bg, pixelRatio: 2, cacheBust: true })
  }

  async function handleDownload() {
    setBusy(true)
    try {
      const dataUrl = await renderPng()
      if (!dataUrl) return
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `${username || 'devcard'}.png`
      a.click()
    } catch {
      // rendering can fail on cross-origin avatar images without CORS
      // headers; there's nothing actionable for the user beyond retrying.
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy() {
    setBusy(true)
    try {
      const dataUrl = await renderPng()
      if (!dataUrl) return
      const blob = await (await fetch(dataUrl)).blob()
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard image writes aren't supported everywhere (older Safari,
      // some Firefox builds) - fail quietly, download still works.
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cardExport">
      <button type="button" className="cardExport__btn" onClick={handleDownload} disabled={busy}>
        <Download className="btn-ico" aria-hidden="true" />
        {busy ? t.downloading : t.download}
      </button>
      {typeof window !== 'undefined' && navigator.clipboard?.write && (
        <button type="button" className="cardExport__btn cardExport__btn--ghost" onClick={handleCopy} disabled={busy}>
          {copied ? <Check className="btn-ico" aria-hidden="true" /> : <Copy className="btn-ico" aria-hidden="true" />}
          {copied ? t.copied : t.copy}
        </button>
      )}
    </div>
  )
}
