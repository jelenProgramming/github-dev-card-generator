import { useCallback, useEffect, useState } from 'react'

// Strings are grouped by the UI section that uses them rather than one flat
// bag of keys. Each section is its own object so a component can destructure
// just the slice it needs, e.g. `t.hero.tagline` or `t.stats.repos`.
const COPY = {
  en: {
    hero: {
      tagline: "Check up on anyone's GitHub without getting out of bed.",
      tryPrefix: 'Try a username like',
      orOwn: 'or your own.',
    },
    search: {
      lookUp: 'Look up',
      loading: 'Loading...',
      placeholder: 'username',
    },
    sections: {
      mostStarred: 'Most-starred repos',
      topLanguages: 'Top languages (by bytes written)',
    },
    profile: {
      joined: 'joined',
      noDescription: 'No description.',
    },
    stats: {
      repos: 'Repos',
      stars: 'Stars',
      forks: 'Forks',
      followers: 'Followers',
    },
    card: {
      download: 'Download PNG',
      downloading: 'Rendering...',
      copy: 'Copy image',
      copied: 'Copied!',
    },
    footer: 'Built with React + Vite | data from the public GitHub API',
  },
  de: {
    hero: {
      tagline: 'GitHub-Profile checken, ohne das Bett zu verlassen.',
      tryPrefix: 'Probier einen Namen wie',
      orOwn: 'oder deinen eigenen.',
    },
    search: {
      lookUp: 'Nachschlagen',
      loading: 'Lädt...',
      placeholder: 'benutzername',
    },
    sections: {
      mostStarred: 'Repos mit den meisten Sternen',
      topLanguages: 'Top-Sprachen (nach Code-Umfang)',
    },
    profile: {
      joined: 'dabei seit',
      noDescription: 'Keine Beschreibung.',
    },
    stats: {
      repos: 'Repos',
      stars: 'Sterne',
      forks: 'Forks',
      followers: 'Follower',
    },
    card: {
      download: 'PNG herunterladen',
      downloading: 'Wird gerendert...',
      copy: 'Bild kopieren',
      copied: 'Kopiert!',
    },
    footer: 'Gebaut mit React + Vite | Daten von der öffentlichen GitHub-API',
  },
  sl: {
    hero: {
      tagline: 'Preveri tuj GitHub profil, ne da bi vstal iz postelje.',
      tryPrefix: 'Poskusi uporabniško ime, kot je',
      orOwn: 'ali svoje.',
    },
    search: {
      lookUp: 'Poišči',
      loading: 'Nalaganje...',
      placeholder: 'uporabniško ime',
    },
    sections: {
      mostStarred: 'Repozitoriji z največ zvezdicami',
      topLanguages: 'Glavni jeziki (po obsegu kode)',
    },
    profile: {
      joined: 'član od',
      noDescription: 'Ni opisa.',
    },
    stats: {
      repos: 'Repozitoriji',
      stars: 'Zvezdice',
      forks: 'Razvejitve',
      followers: 'Sledilci',
    },
    card: {
      download: 'Prenesi PNG',
      downloading: 'Izrisujem...',
      copy: 'Kopiraj sliko',
      copied: 'Kopirano!',
    },
    footer: 'Zgrajeno z React + Vite | podatki z javnega API-ja GitHub',
  },
}

const STORAGE_KEY = 'devcard:lang'
const SUPPORTED = Object.keys(COPY)

function readStoredLang() {
  if (typeof window === 'undefined') return 'en'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return SUPPORTED.includes(stored) ? stored : 'en'
  } catch {
    return 'en'
  }
}

function persistLang(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // localStorage can be unavailable (private mode, quota, disabled) - the
    // toggle still works for the session, it just won't be remembered.
  }
}

// Small hook wrapping language selection + persistence so App doesn't have
// to carry the load/save logic inline. Returns the active language code,
// its copy object, and a setter that also persists + updates <html lang>.
export function useLang() {
  const [lang, setLangState] = useState(readStoredLang)

  useEffect(() => {
    document.documentElement.lang = lang //also on first load, not just when you click a button
  }, [lang])

  const setLang = useCallback((next) => {
    if (!SUPPORTED.includes(next)) return
    setLangState(next)
    persistLang(next)
  }, [])

  return { lang, t: COPY[lang], setLang, supported: SUPPORTED }
}
