import { useState } from 'react'
import { toBlob, toPng } from 'html-to-image'
import { Download, Copy, Check } from 'lucide-react'

export default function CardExport({ cardRef, username, t }) {
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  //page background, otherwise the png is transparent
  function render_options() {
    return { backgroundColor: getComputedStyle(document.body).backgroundColor, pixelRatio: 2, cacheBust: true }
  }

  async function handleDownload() {
    setBusy(true)
    try {
      const dataUrl = await toPng(cardRef.current, render_options())
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `${username || 'devcard'}.png`
      a.click()
    } catch {
      //render failed, nothing the user can do but retry
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy() {
    setBusy(true)
    try {
      //blob passed as a promise so safari still counts it as part of the click
      const png = toBlob(cardRef.current, render_options())
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      //no image clipboard in some browsers, download still works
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
