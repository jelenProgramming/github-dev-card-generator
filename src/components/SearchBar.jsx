import { useState } from 'react'
import { Search } from 'lucide-react'

export default function SearchBar({ onSearch, loading, t }) {
  const [value, setValue] = useState('')

  function submit(e) {
    e.preventDefault()
    const username = value.trim()
    if (username) onSearch(username) //empty search would just be a 404
  }

  return (
    <form className="search" onSubmit={submit}>
      <span className="search__prefix">github.com/</span>
      <input
        className="search__input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t.placeholder}
        autoFocus
        spellCheck={false}
      />
      <button className="search__btn" type="submit" disabled={loading}>
        {loading ? (
          t.loading
        ) : (
          <>
            <Search className="btn-ico" aria-hidden="true" /> {t.lookUp}
          </>
        )}
      </button>
    </form>
  )
}
