import { useState } from 'react'
import { toPng } from 'html-to-image'
import { Download, Copy, Check } from 'lucide-react'

// turns the card (cardRef) into a PNG in the browser, nothing gets uploaded anywhere
export default function CardExport({ cardRef, username, t }) {
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  function renderPng() {
    const bg = getComputedStyle(document.body).backgroundColor //otherwise the PNG background is transparent
    return toPng(cardRef.current, { backgroundColor: bg, pixelRatio: 2, cacheBust: true }) //2x so it stays sharp
  }

  async function download() {
    setBusy(true)
    try {
      const dataUrl = await renderPng()
      const a = document.createElement('a') //fake link + click is the simplest way to download a data URL
      a.href = dataUrl
      a.download = `${username || 'devcard'}.png`
      a.click()
    } catch {
      //rendering can fail if an image (avatar) has no CORS headers, nothing to do but try again
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    setBusy(true)
    try {
      const dataUrl = await renderPng()
      const blob = await (await fetch(dataUrl)).blob() //clipboard wants a Blob, fetch() turns the data URL into one
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1800) //"Copied!" for a bit, then back to normal
    } catch {
      //not every browser lets you put images in the clipboard, download still works
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cardExport">
      <button type="button" className="cardExport__btn" onClick={download} disabled={busy}>
        <Download className="btn-ico" aria-hidden="true" />
        {busy ? t.downloading : t.download}
      </button>
      {navigator.clipboard?.write && ( //no button at all if the browser can't copy images
        <button
          type="button"
          className="cardExport__btn cardExport__btn--ghost"
          onClick={copy}
          disabled={busy}
        >
          {copied ? (
            <Check className="btn-ico" aria-hidden="true" />
          ) : (
            <Copy className="btn-ico" aria-hidden="true" />
          )}
          {copied ? t.copied : t.copy}
        </button>
      )}
    </div>
  )
}
