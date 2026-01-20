// Simplified loadBibleChapter that uses HelloAO API
import { loadBibleChapterFromAPI } from './helloaoApi'

export type Verse = {
  Livre: number
  Chapitre: number
  Verset: number
  Texte: string
}

export type BibleErrorType =
  | 'BIBLE_NOT_FOUND'
  | 'CHAPTER_NOT_FOUND'
  | 'DATABASE_CORRUPTED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'

export type BibleError = {
  type: BibleErrorType
  message: string
}

export type BibleChapterResult<T> = {
  success: boolean
  data?: T
  error?: BibleError
}

export async function loadBibleChapter(
  bookNb: number,
  chapterNb: number,
  version: string = 'BSB'
): Promise<BibleChapterResult<Verse[]>> {
  try {
    const verses = await loadBibleChapterFromAPI(bookNb, chapterNb, version)
    return {
      success: true,
      data: verses,
    }
  } catch (error) {
    console.error('Error loading Bible chapter:', error)
    return {
      success: false,
      error: {
        type: 'NETWORK_ERROR',
        message: error instanceof Error ? error.message : 'Failed to load Bible chapter',
      },
    }
  }
}

export default loadBibleChapter
