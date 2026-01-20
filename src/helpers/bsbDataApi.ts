// BSB Data API - loads pre-generated BSB Bible data with Strong's numbers
// Data source: /public/bsb-data/base/

// Book code mapping (book number -> 3-letter code)
const BOOK_CODES: Record<number, string> = {
  1: 'GEN',
  2: 'EXO',
  3: 'LEV',
  4: 'NUM',
  5: 'DEU',
  6: 'JOS',
  7: 'JDG',
  8: 'RUT',
  9: '1SA',
  10: '2SA',
  11: '1KI',
  12: '2KI',
  13: '1CH',
  14: '2CH',
  15: 'EZR',
  16: 'NEH',
  17: 'EST',
  18: 'JOB',
  19: 'PSA',
  20: 'PRO',
  21: 'ECC',
  22: 'SNG',
  23: 'ISA',
  24: 'JER',
  25: 'LAM',
  26: 'EZK',
  27: 'DAN',
  28: 'HOS',
  29: 'JOL',
  30: 'AMO',
  31: 'OBA',
  32: 'JON',
  33: 'MIC',
  34: 'NAM',
  35: 'HAB',
  36: 'ZEP',
  37: 'HAG',
  38: 'ZEC',
  39: 'MAL',
  40: 'MAT',
  41: 'MRK',
  42: 'LUK',
  43: 'JHN',
  44: 'ACT',
  45: 'ROM',
  46: '1CO',
  47: '2CO',
  48: 'GAL',
  49: 'EPH',
  50: 'PHP',
  51: 'COL',
  52: '1TH',
  53: '2TH',
  54: '1TI',
  55: '2TI',
  56: 'TIT',
  57: 'PHM',
  58: 'HEB',
  59: 'JAS',
  60: '1PE',
  61: '2PE',
  62: '1JN',
  63: '2JN',
  64: '3JN',
  65: 'JUD',
  66: 'REV',
}

// Reverse mapping for book code to number
const BOOK_NUMBERS: Record<string, number> = Object.fromEntries(
  Object.entries(BOOK_CODES).map(([num, code]) => [code, parseInt(num)])
)

// Types matching the BSB display format
export type BSBWord = [string, string | null] // [text, strongs_number or null]

export type BSBVerse = {
  b: string // book code
  c: number // chapter
  v: number // verse
  w: BSBWord[] // words
  citations?: string[] // optional inline citations
}

export type BSBChapter = {
  book: string
  chapter: number
  verses: BSBVerse[]
}

// Heading types
export type BSBHeading = {
  id: string
  b: string // book code
  c: number // chapter
  before_v: number // appears before this verse
  level: 's1' | 's2' | 'r' // s1 = main section, s2 = subsection, r = reference
  text: string
  refs: string[] // parallel passage references
}

// Index entry with cross-references and morphology
export type BSBMorphEntry = {
  s: string // Strong's number
  m: string // morphology code
  p: string // part of speech
  l: string // original language word (lemma)
}

export type BSBIndexEntry = {
  id: string // e.g. "GEN.1.1"
  b: string // book code
  c: number // chapter
  v: number // verse
  t: string // text
  s: string[] // Strong's numbers in verse
  x: string[] // cross-references
  tp: string[] // topical references (Nave's)
  g: Record<string, unknown> // glosses
  m?: BSBMorphEntry[] // morphology (CC-BY only)
  h?: string[] // heading IDs that appear before this verse
  citations?: string[] // inline citations
}

// Cache for loaded data
const bookCache = new Map<string, BSBVerse[]>()
const indexCache = new Map<string, BSBIndexEntry>()
let headingsCache: BSBHeading[] | null = null
let indexLoaded = false

// Base paths for BSB data files
const BSB_DATA_BASE = '/bsb-data/base'

/**
 * Load entire book display data from JSONL file
 */
async function loadBookData(bookCode: string): Promise<BSBVerse[]> {
  if (bookCache.has(bookCode)) {
    return bookCache.get(bookCode)!
  }

  try {
    const url = `${BSB_DATA_BASE}/display/${bookCode}.jsonl`
    const response = await fetch(url)
    if (!response.ok) {
      console.error(`Failed to load BSB book ${bookCode}: ${response.status}`)
      return []
    }

    const text = await response.text()
    const lines = text.trim().split('\n')
    const verses: BSBVerse[] = lines.map(line => JSON.parse(line))

    bookCache.set(bookCode, verses)
    return verses
  } catch (error) {
    console.error(`Error loading BSB book ${bookCode}:`, error)
    return []
  }
}

/**
 * Load headings data
 */
export async function loadHeadings(): Promise<BSBHeading[]> {
  if (headingsCache) {
    return headingsCache
  }

  try {
    const url = `${BSB_DATA_BASE}/headings.jsonl`
    const response = await fetch(url)
    if (!response.ok) {
      console.error(`Failed to load headings: ${response.status}`)
      return []
    }

    const text = await response.text()
    const lines = text.trim().split('\n')
    headingsCache = lines.map(line => JSON.parse(line))
    return headingsCache
  } catch (error) {
    console.error('Error loading headings:', error)
    return []
  }
}

/**
 * Get headings for a specific chapter
 */
export async function getChapterHeadings(bookCode: string, chapter: number): Promise<BSBHeading[]> {
  const allHeadings = await loadHeadings()
  return allHeadings.filter(h => h.b === bookCode && h.c === chapter)
}

/**
 * Load index data (with cross-references and morphology)
 * Uses CC-BY index which includes morphology data
 */
export async function loadIndexForBook(bookCode: string): Promise<Map<string, BSBIndexEntry>> {
  // Check if already loaded for this book
  const firstKey = `${bookCode}.1.1`
  if (indexCache.has(firstKey)) {
    // Return filtered entries for this book
    const result = new Map<string, BSBIndexEntry>()
    indexCache.forEach((entry, key) => {
      if (entry.b === bookCode) {
        result.set(key, entry)
      }
    })
    return result
  }

  // If not loaded yet, load entire index (it's one file)
  if (!indexLoaded) {
    try {
      const url = `${BSB_DATA_BASE}/index-cc-by/bible-index.jsonl`
      const response = await fetch(url)
      if (!response.ok) {
        console.error(`Failed to load index: ${response.status}`)
        return new Map()
      }

      const text = await response.text()
      const lines = text.trim().split('\n')
      for (const line of lines) {
        const entry: BSBIndexEntry = JSON.parse(line)
        indexCache.set(entry.id, entry)
      }
      indexLoaded = true
    } catch (error) {
      console.error('Error loading index:', error)
      return new Map()
    }
  }

  // Return filtered entries for this book
  const result = new Map<string, BSBIndexEntry>()
  indexCache.forEach((entry, key) => {
    if (entry.b === bookCode) {
      result.set(key, entry)
    }
  })
  return result
}

/**
 * Get index entry for a specific verse
 */
export async function getVerseIndex(
  bookCode: string,
  chapter: number,
  verse: number
): Promise<BSBIndexEntry | null> {
  const id = `${bookCode}.${chapter}.${verse}`

  if (indexCache.has(id)) {
    return indexCache.get(id)!
  }

  // Load the index if not loaded
  await loadIndexForBook(bookCode)
  return indexCache.get(id) || null
}

/**
 * Get cross-references for a verse
 */
export async function getCrossReferences(
  bookCode: string,
  chapter: number,
  verse: number
): Promise<string[]> {
  const entry = await getVerseIndex(bookCode, chapter, verse)
  return entry?.x || []
}

/**
 * Get morphology data for a verse (requires CC-BY index)
 */
export async function getMorphology(
  bookCode: string,
  chapter: number,
  verse: number
): Promise<BSBMorphEntry[]> {
  const entry = await getVerseIndex(bookCode, chapter, verse)
  return entry?.m || []
}

/**
 * Load BSB chapter data with Strong's numbers embedded
 */
export async function loadBSBChapter(
  bookNumber: number,
  chapterNumber: number
): Promise<BSBChapter | null> {
  const bookCode = BOOK_CODES[bookNumber]
  if (!bookCode) {
    console.error(`Unknown book number: ${bookNumber}`)
    return null
  }

  const bookData = await loadBookData(bookCode)
  if (bookData.length === 0) {
    return null
  }

  // Filter verses for this chapter
  const chapterVerses = bookData.filter(v => v.c === chapterNumber)
  if (chapterVerses.length === 0) {
    return null
  }

  return {
    book: bookCode,
    chapter: chapterNumber,
    verses: chapterVerses,
  }
}

/**
 * Load BSB chapter with enriched data (headings, cross-refs, morphology)
 */
export async function loadEnrichedBSBChapter(
  bookNumber: number,
  chapterNumber: number
): Promise<{
  chapter: BSBChapter
  headings: BSBHeading[]
  indexEntries: Map<string, BSBIndexEntry>
} | null> {
  const bookCode = BOOK_CODES[bookNumber]
  if (!bookCode) {
    return null
  }

  const [chapter, headings, indexEntries] = await Promise.all([
    loadBSBChapter(bookNumber, chapterNumber),
    getChapterHeadings(bookCode, chapterNumber),
    loadIndexForBook(bookCode),
  ])

  if (!chapter) {
    return null
  }

  // Filter index entries to just this chapter
  const chapterIndex = new Map<string, BSBIndexEntry>()
  indexEntries.forEach((entry, key) => {
    if (entry.c === chapterNumber) {
      chapterIndex.set(key, entry)
    }
  })

  return {
    chapter,
    headings,
    indexEntries: chapterIndex,
  }
}

/**
 * Parse a reference string like "GEN.1.1" or "JHN 1:1-5" into components
 */
export function parseReference(
  ref: string
): { book: string; chapter: number; verse?: number; endVerse?: number } | null {
  // Handle format "GEN.1.1"
  const dotMatch = ref.match(/^([A-Z0-9]+)\.(\d+)\.(\d+)$/)
  if (dotMatch) {
    return {
      book: dotMatch[1],
      chapter: parseInt(dotMatch[2]),
      verse: parseInt(dotMatch[3]),
    }
  }

  // Handle format "JHN 1:1-5" or "JHN 1:1"
  const colonMatch = ref.match(/^([A-Z0-9]+)\s+(\d+):(\d+)(?:-(\d+))?$/)
  if (colonMatch) {
    return {
      book: colonMatch[1],
      chapter: parseInt(colonMatch[2]),
      verse: parseInt(colonMatch[3]),
      endVerse: colonMatch[4] ? parseInt(colonMatch[4]) : undefined,
    }
  }

  return null
}

/**
 * Format a reference for display
 */
export function formatReference(bookCode: string, chapter: number, verse?: number): string {
  if (verse !== undefined) {
    return `${bookCode} ${chapter}:${verse}`
  }
  return `${bookCode} ${chapter}`
}

/**
 * Get plain text from a BSB verse (words joined)
 */
export function getBSBVerseText(verse: BSBVerse): string {
  return verse.w.map(([text]) => text).join('')
}

/**
 * Get book code from number
 */
export function getBookCode(bookNumber: number): string {
  return BOOK_CODES[bookNumber] || 'GEN'
}

/**
 * Get book number from code
 */
export function getBookNumber(bookCode: string): number {
  return BOOK_NUMBERS[bookCode] || 1
}

/**
 * Check if a book is Old Testament (uses Hebrew Strong's)
 */
export function isOldTestament(bookNumber: number): boolean {
  return bookNumber >= 1 && bookNumber <= 39
}

/**
 * Clear all caches (useful for memory management)
 */
export function clearBSBCache(): void {
  bookCache.clear()
  indexCache.clear()
  headingsCache = null
  indexLoaded = false
}

/**
 * Ensure the full index is loaded (for concordance search)
 */
async function ensureIndexLoaded(): Promise<void> {
  if (indexLoaded) return

  try {
    const url = `${BSB_DATA_BASE}/index-cc-by/bible-index.jsonl`
    const response = await fetch(url)
    if (!response.ok) {
      console.error(`Failed to load index: ${response.status}`)
      return
    }

    const text = await response.text()
    const lines = text.trim().split('\n')
    for (const line of lines) {
      const entry: BSBIndexEntry = JSON.parse(line)
      indexCache.set(entry.id, entry)
    }
    indexLoaded = true
  } catch (error) {
    console.error('Error loading index:', error)
  }
}

/**
 * Search concordance - find all verses containing a Strong's number
 * Returns results with book, chapter, verse, and text snippet
 */
export async function searchConcordance(
  strongsNumber: string,
  onProgress?: (results: ConcordanceResult[]) => void
): Promise<ConcordanceResult[]> {
  await ensureIndexLoaded()

  const normalized = strongsNumber.toUpperCase()
  const results: ConcordanceResult[] = []

  // Determine if Hebrew (OT) or Greek (NT)
  const isHebrew = normalized.startsWith('H')

  // Search through all cached index entries
  indexCache.forEach(entry => {
    // Filter by testament
    const bookNum = BOOK_NUMBERS[entry.b] || 0
    const isOT = bookNum >= 1 && bookNum <= 39

    // Skip if wrong testament
    if (isHebrew && !isOT) return
    if (!isHebrew && isOT) return

    // Check if this verse contains the Strong's number
    if (entry.s && entry.s.includes(normalized)) {
      results.push({
        bookCode: entry.b,
        bookNumber: bookNum,
        chapter: entry.c,
        verse: entry.v,
        text: entry.t,
      })
    }
  })

  // Sort results by book order, then chapter, then verse
  results.sort((a, b) => {
    if (a.bookNumber !== b.bookNumber) return a.bookNumber - b.bookNumber
    if (a.chapter !== b.chapter) return a.chapter - b.chapter
    return a.verse - b.verse
  })

  return results
}

/**
 * Concordance search result type
 */
export type ConcordanceResult = {
  bookCode: string
  bookNumber: number
  chapter: number
  verse: number
  text: string
}
