// Strong's Lexicon API - loads Hebrew and Greek lexicon data
// Data source: /public/data/strongs/lexicon/

export type LexiconEntry = {
  word: string // Hebrew/Greek word
  translit: string // Transliteration
  pron: string // Pronunciation
  def: string // Short definition
  fullDef: string // Full definition
  kjv: string // KJV usage
  // STEPBible enhanced fields
  gloss?: string // Brief translation/gloss
  morph?: string // Morphology code (e.g., "H:N-M" for Hebrew Noun-Masculine)
  stepDef?: string // Extended definition from STEPBible
}

// Cache for loaded lexicon data
const lexiconCache: {
  hebrew: Record<string, LexiconEntry> | null
  greek: Record<string, LexiconEntry> | null
} = {
  hebrew: null,
  greek: null,
}

// Base path for data files (Vite serves /public automatically)
const DATA_BASE = '/data/strongs'

/**
 * Load Hebrew lexicon
 */
export async function loadHebrewLexicon(): Promise<Record<string, LexiconEntry>> {
  if (lexiconCache.hebrew) {
    return lexiconCache.hebrew
  }

  try {
    const url = `${DATA_BASE}/lexicon/hebrew.json`
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to load Hebrew lexicon: ${response.status}`)
    }

    const data = await response.json()
    lexiconCache.hebrew = data
    return data
  } catch (error) {
    console.error(`Error loading Hebrew lexicon:`, error)
    return {}
  }
}

/**
 * Load Greek lexicon
 */
export async function loadGreekLexicon(): Promise<Record<string, LexiconEntry>> {
  if (lexiconCache.greek) {
    return lexiconCache.greek
  }

  try {
    const url = `${DATA_BASE}/lexicon/greek.json`
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to load Greek lexicon: ${response.status}`)
    }

    const data = await response.json()
    lexiconCache.greek = data
    return data
  } catch (error) {
    console.error(`Error loading Greek lexicon:`, error)
    return {}
  }
}

/**
 * Get lexicon entry for a Strong's number
 */
export async function getLexiconEntry(strongsNumber: string): Promise<LexiconEntry | null> {
  if (!strongsNumber) return null

  const normalized = strongsNumber.toUpperCase()

  if (normalized.startsWith('H')) {
    const lexicon = await loadHebrewLexicon()
    return lexicon[normalized] || null
  } else if (normalized.startsWith('G')) {
    const lexicon = await loadGreekLexicon()
    return lexicon[normalized] || null
  }

  return null
}

/**
 * Get the original word (Hebrew/Greek) for a Strong's number
 * This is a quick lookup that returns just the word, useful for interlinear display
 */
export async function getOriginalWord(strongsNumber: string): Promise<string | null> {
  const entry = await getLexiconEntry(strongsNumber)
  return entry?.word || null
}

/**
 * Preload both lexicons for faster lookups
 */
export async function preloadLexicons(): Promise<void> {
  await Promise.all([loadHebrewLexicon(), loadGreekLexicon()])
}

/**
 * Get multiple lexicon entries at once (for displaying interlinear text)
 */
export async function getLexiconEntries(
  strongsNumbers: string[]
): Promise<Record<string, LexiconEntry>> {
  const results: Record<string, LexiconEntry> = {}

  // Preload lexicons first
  const [hebrew, greek] = await Promise.all([loadHebrewLexicon(), loadGreekLexicon()])

  for (const num of strongsNumbers) {
    if (!num) continue
    const normalized = num.toUpperCase()
    if (normalized.startsWith('H') && hebrew[normalized]) {
      results[normalized] = hebrew[normalized]
    } else if (normalized.startsWith('G') && greek[normalized]) {
      results[normalized] = greek[normalized]
    }
  }

  return results
}
