// HelloAO Bible API Service
// https://bible.helloao.org/docs/reference/

const API_BASE = 'https://bible.helloao.org/api'

// Types based on HelloAO API response structure
export type HelloAOTranslation = {
  id: string
  name: string
  website: string
  licenseUrl: string
  shortName: string
  englishName: string
  language: string
  textDirection: 'ltr' | 'rtl'
  sha256: string
  availableFormats: string[]
  listOfBooksApiLink: string
  numberOfBooks: number
  totalNumberOfChapters: number
  totalNumberOfVerses: number
}

export type HelloAOBook = {
  id: string
  translationId: string
  name: string
  commonName: string
  title: string
  order: number
  numberOfChapters: number
  sha256: string
  firstChapterNumber: number
  firstChapterApiLink: string
  lastChapterNumber: number
  lastChapterApiLink: string
  totalNumberOfVerses: number
}

export type HelloAOFootnote = {
  noteId: number
  caller: string
  text: string
  reference: {
    chapter: number
    verse: number
  }
}

export type HelloAOVerseContent = string | { noteId: number } | { lineBreak: true }

export type HelloAOContentItem =
  | {
      type: 'verse'
      number: number
      content: HelloAOVerseContent[]
      poem?: number
    }
  | {
      type: 'heading'
      content: string[]
    }
  | {
      type: 'line_break'
    }

export type HelloAOChapterContent = {
  number: number
  content: HelloAOContentItem[]
  footnotes?: HelloAOFootnote[]
}

export type HelloAOChapterResponse = {
  translation: {
    id: string
    name: string
    language: string
  }
  book: {
    id: string
    name: string
  }
  chapter: HelloAOChapterContent
  thisChapterLink: string
  thisChapterAudioLinks?: Record<string, { reader: string; url: string }>
  nextChapterApiLink?: string
  nextChapterAudioLinks?: Record<string, { reader: string; url: string }>
  previousChapterApiLink?: string
  previousChapterAudioLinks?: Record<string, { reader: string; url: string }>
  numberOfVerses: number
}

export type HelloAOBooksResponse = {
  translation: {
    id: string
    name: string
    language: string
  }
  books: HelloAOBook[]
}

// Cache for API responses
const cache = new Map<string, any>()

async function fetchWithCache<T>(url: string): Promise<T> {
  if (cache.has(url)) {
    return cache.get(url) as T
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  cache.set(url, data)
  return data as T
}

// Get all available translations
export async function getTranslations(): Promise<HelloAOTranslation[]> {
  const data = await fetchWithCache<{ translations: HelloAOTranslation[] }>(
    `${API_BASE}/available_translations.json`
  )
  return data.translations
}

// Get translations filtered by language
export async function getTranslationsByLanguage(language: string): Promise<HelloAOTranslation[]> {
  const translations = await getTranslations()
  return translations.filter(t => t.language.toLowerCase() === language.toLowerCase())
}

// Get books for a specific translation
export async function getBooks(translationId: string): Promise<HelloAOBook[]> {
  const data = await fetchWithCache<HelloAOBooksResponse>(`${API_BASE}/${translationId}/books.json`)
  return data.books
}

// Get a specific chapter
export async function getChapter(
  translationId: string,
  bookId: string,
  chapterNumber: number
): Promise<HelloAOChapterResponse> {
  return fetchWithCache<HelloAOChapterResponse>(
    `${API_BASE}/${translationId}/${bookId}/${chapterNumber}.json`
  )
}

// Convert HelloAO verse format to plain text
export function verseContentToText(content: HelloAOVerseContent[]): string {
  return content
    .map(item => {
      if (typeof item === 'string') return item
      if ('lineBreak' in item) return '\n'
      return '' // Skip footnote markers in plain text
    })
    .join('')
}

// Convert HelloAO chapter to simplified verse array (compatible with existing app structure)
export function chapterToVerses(
  chapterContent: HelloAOChapterContent,
  bookNumber: number
): Array<{ Livre: number; Chapitre: number; Verset: number; Texte: string }> {
  const verses: Array<{ Livre: number; Chapitre: number; Verset: number; Texte: string }> = []

  for (const item of chapterContent.content) {
    if (item.type === 'verse') {
      verses.push({
        Livre: bookNumber,
        Chapitre: chapterContent.number,
        Verset: item.number,
        Texte: verseContentToText(item.content),
      })
    }
  }

  return verses
}

// Map between standard book numbers (1-66) and HelloAO book IDs
const BOOK_ID_MAP: Record<number, string> = {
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

export function getBookIdFromNumber(bookNumber: number): string {
  return BOOK_ID_MAP[bookNumber] || 'GEN'
}

export function getBookNumberFromId(bookId: string): number {
  const entry = Object.entries(BOOK_ID_MAP).find(([, id]) => id === bookId)
  return entry ? parseInt(entry[0], 10) : 1
}

// Default translation mappings for the app's existing version codes
const VERSION_TO_HELLOAO: Record<string, string> = {
  // French
  LSG: 'FLS', // Louis Segond (closest available)
  // English
  KJV: 'KJV',
  ESV: 'ESV',
  NIV: 'NIV84', // Closest available
  // Default fallback
  DEFAULT: 'BSB', // Berean Standard Bible (good quality, freely available)
}

export function mapVersionToHelloAO(versionCode: string): string {
  return VERSION_TO_HELLOAO[versionCode] || VERSION_TO_HELLOAO.DEFAULT
}

// Main function to load a Bible chapter (replacement for loadBibleChapter)
export async function loadBibleChapterFromAPI(
  bookNumber: number,
  chapterNumber: number,
  versionCode: string = 'BSB'
): Promise<Array<{ Livre: number; Chapitre: number; Verset: number; Texte: string }>> {
  const translationId = mapVersionToHelloAO(versionCode)
  const bookId = getBookIdFromNumber(bookNumber)

  try {
    const response = await getChapter(translationId, bookId, chapterNumber)
    return chapterToVerses(response.chapter, bookNumber)
  } catch (error) {
    console.error(`Failed to load chapter ${bookId} ${chapterNumber} from ${translationId}:`, error)
    throw error
  }
}

// Clear the cache (useful for memory management)
export function clearCache(): void {
  cache.clear()
}

export default {
  getTranslations,
  getTranslationsByLanguage,
  getBooks,
  getChapter,
  loadBibleChapterFromAPI,
  getBookIdFromNumber,
  getBookNumberFromId,
  mapVersionToHelloAO,
  verseContentToText,
  chapterToVerses,
  clearCache,
}
