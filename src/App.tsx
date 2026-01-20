/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react'
import { useEffect, useState, useRef } from 'react'

import { loadBibleChapterFromAPI, getTranslations, HelloAOTranslation } from '~helpers/helloaoApi'
import { getLexiconEntry, getLexiconEntries, LexiconEntry } from '~helpers/strongsApi'
import {
  loadEnrichedBSBChapter,
  BSBChapter,
  BSBVerse,
  BSBHeading,
  BSBIndexEntry,
  BSBMorphEntry,
  getBookNumber,
  isOldTestament,
  searchConcordance,
  ConcordanceResult,
} from '~helpers/bsbDataApi'
import books from '~assets/bible_versions/books-desc'
import { themes, themeNames, ThemeColors } from './themes/allThemes'

type Verse = {
  Livre: number
  Chapitre: number
  Verset: number
  Texte: string
}

type Screen =
  | 'reader'
  | 'bookSelector'
  | 'translationSelector'
  | 'chapterSelector'
  | 'themeSelector'
  | 'concordance'
  | 'strongDetail'

const DEFAULT_TRANSLATION = 'BSB'

export default function App() {
  // Theme
  const [themeName, setThemeName] = useState<string>(() => {
    return localStorage.getItem('bible-theme') || 'default'
  })
  const colors = themes[themeName] || themes.default

  // Navigation
  const [screen, setScreen] = useState<Screen>('reader')
  const [translation, setTranslation] = useState(DEFAULT_TRANSLATION)
  const [bookNumber, setBookNumber] = useState(1)
  const [chapter, setChapter] = useState(1)
  const [verses, setVerses] = useState<Verse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [availableTranslations, setAvailableTranslations] = useState<HelloAOTranslation[]>([])

  // Display mode state
  type DisplayMode = 'text' | 'strongs' | 'interlinear-compact' | 'interlinear-full'
  const [displayMode, setDisplayMode] = useState<DisplayMode>('text')
  const [showModeDropdown, setShowModeDropdown] = useState(false)

  // Hebrew word order toggle (for OT interlinear modes)
  const [useHebrewWordOrder, setUseHebrewWordOrder] = useState(false)

  // Lexicon state (for bottom sheet word details)
  const [selectedStrongs, setSelectedStrongs] = useState<string | null>(null)
  const [lexiconEntry, setLexiconEntry] = useState<LexiconEntry | null>(null)
  const [showLexicon, setShowLexicon] = useState(false)

  // Concordance state
  const [concordanceStrong, setConcordanceStrong] = useState<string | null>(null)
  const [concordanceResults, setConcordanceResults] = useState<ConcordanceResult[]>([])
  const [concordanceLoading, setConcordanceLoading] = useState(false)

  // Lexicon cache for interlinear display (Strong's number -> entry)
  const [lexiconCache, setLexiconCache] = useState<Record<string, LexiconEntry>>({})

  // BSB enriched data (chapter, headings, cross-refs, morphology)
  const [bsbData, setBsbData] = useState<BSBChapter | null>(null)
  const [bsbHeadings, setBsbHeadings] = useState<BSBHeading[]>([])
  const [bsbIndex, setBsbIndex] = useState<Map<string, BSBIndexEntry>>(new Map())
  const [bsbLoading, setBsbLoading] = useState(false)

  // Whether we need BSB data (all modes except plain text)
  const needsBsbData = displayMode !== 'text'

  // Swipe handling
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)
  const contentRef = useRef<HTMLDivElement>(null)

  const currentBook = books.find(b => b.Numero === bookNumber) || books[0]
  const isHebrew = isOldTestament(bookNumber)

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('bible-theme', themeName)
  }, [themeName])

  // Load translations
  useEffect(() => {
    getTranslations()
      .then(translations => {
        const popularIds = ['BSB', 'KJV', 'WEB', 'ASV', 'LSG', 'FLS', 'ESV']
        const filtered = translations.filter(
          t => popularIds.includes(t.id) || t.language === 'English' || t.language === 'French'
        )
        setAvailableTranslations(filtered.slice(0, 20))
      })
      .catch(console.error)
  }, [])

  // Load chapter
  useEffect(() => {
    setLoading(true)
    setError(null)
    loadBibleChapterFromAPI(bookNumber, chapter, translation)
      .then(loadedVerses => {
        setVerses(loadedVerses)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading chapter:', err)
        setError('Failed to load chapter. Please try again.')
        setLoading(false)
      })
  }, [bookNumber, chapter, translation])

  // Load BSB enriched data (chapter, headings, cross-refs, morphology)
  useEffect(() => {
    if (needsBsbData) {
      setBsbLoading(true)
      loadEnrichedBSBChapter(bookNumber, chapter)
        .then(async result => {
          if (result) {
            setBsbData(result.chapter)
            setBsbHeadings(result.headings)
            setBsbIndex(result.indexEntries)

            // For interlinear modes, also load lexicon entries for all Strong's numbers
            if (displayMode === 'interlinear-compact' || displayMode === 'interlinear-full') {
              const allStrongs = new Set<string>()
              for (const verse of result.chapter.verses) {
                for (const [, strongs] of verse.w) {
                  if (strongs) allStrongs.add(strongs)
                }
              }
              const entries = await getLexiconEntries(Array.from(allStrongs))
              setLexiconCache(prev => ({ ...prev, ...entries }))
            }
          }
          setBsbLoading(false)
        })
        .catch(err => {
          console.error('Error loading BSB data:', err)
          setBsbLoading(false)
        })
    }
  }, [needsBsbData, displayMode, bookNumber, chapter])

  // Load lexicon entry
  useEffect(() => {
    if (selectedStrongs) {
      getLexiconEntry(selectedStrongs)
        .then(entry => {
          setLexiconEntry(entry)
          setShowLexicon(true)
        })
        .catch(console.error)
    }
  }, [selectedStrongs])

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!showModeDropdown) return

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-dropdown]')) {
        setShowModeDropdown(false)
      }
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [showModeDropdown])

  // Swipe handlers - only trigger if not tapping on interactive elements
  const swipeStartY = useRef(0)
  const isTapOnWord = useRef(false)

  const handleTouchStart = (e: React.TouchEvent) => {
    // Check if touch started on a clickable word
    const target = e.target as HTMLElement
    isTapOnWord.current = target.closest('button[data-strongs]') !== null
    touchStartX.current = e.touches[0].clientX
    swipeStartY.current = e.touches[0].clientY
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    // Don't trigger swipe if user tapped on a word
    if (isTapOnWord.current) {
      isTapOnWord.current = false
      return
    }

    const diff = touchStartX.current - touchEndX.current
    const threshold = 50

    if (Math.abs(diff) > threshold) {
      if (diff > 0) {
        // Swiped left - next chapter
        goToNextChapter()
      } else {
        // Swiped right - previous chapter
        goToPrevChapter()
      }
    }
  }

  const goToPrevChapter = () => {
    if (chapter > 1) {
      setChapter(chapter - 1)
    } else if (bookNumber > 1) {
      const prevBook = books.find(b => b.Numero === bookNumber - 1)
      if (prevBook) {
        setBookNumber(bookNumber - 1)
        setChapter(prevBook.Chapitres)
      }
    }
  }

  const goToNextChapter = () => {
    if (chapter < currentBook.Chapitres) {
      setChapter(chapter + 1)
    } else if (bookNumber < 66) {
      setBookNumber(bookNumber + 1)
      setChapter(1)
    }
  }

  const selectBook = (numero: number) => {
    setBookNumber(numero)
    setChapter(1)
    setScreen('reader')
  }

  const selectChapter = (ch: number) => {
    setChapter(ch)
    setScreen('reader')
  }

  const selectTranslation = (id: string) => {
    setTranslation(id)
    setScreen('reader')
  }

  const selectTheme = (name: string) => {
    setThemeName(name)
    setScreen('reader')
  }

  const handleStrongsPress = (strongsNumber: string) => {
    setSelectedStrongs(strongsNumber)
  }

  const closeLexicon = () => {
    setShowLexicon(false)
    setSelectedStrongs(null)
    setLexiconEntry(null)
  }

  const openConcordance = (strongsNumber: string) => {
    setConcordanceStrong(strongsNumber)
    setScreen('concordance')
    closeLexicon()
    runConcordanceSearch(strongsNumber)
  }

  const openStrongDetail = () => {
    // Close the modal first
    setShowLexicon(false)
    // Keep the entry and strongs number, just change screen
    setScreen('strongDetail')
  }

  // Search concordance - find all verses with this Strong's number
  const runConcordanceSearch = async (strongsNumber: string) => {
    setConcordanceLoading(true)
    setConcordanceResults([])

    try {
      const results = await searchConcordance(strongsNumber)
      setConcordanceResults(results)
    } catch (error) {
      console.error('Concordance search error:', error)
    }

    setConcordanceLoading(false)
  }

  const styles = createStyles(colors)

  // Display mode labels for dropdown
  const displayModeLabels: Record<DisplayMode, string> = {
    text: 'Text',
    strongs: "Strong's Numbers",
    'interlinear-compact': `${isHebrew ? 'Hebrew' : 'Greek'} Compact`,
    'interlinear-full': `${isHebrew ? 'Hebrew' : 'Greek'} Full`,
  }

  // Render verse with Strong's numbers inline using BSB data (strongs mode)
  // BSB data has text and Strong's numbers already properly aligned
  const renderBSBStrongsVerse = (verse: BSBVerse) => {
    return (
      <div key={verse.v} css={styles.verseRow}>
        <span css={styles.verseNumber}>{verse.v}</span>
        <div css={styles.strongsInlineContent}>
          {verse.w.map(([text, strongs], idx) => {
            // If no Strong's number or just whitespace/punctuation, render plain text
            if (!strongs || /^[\s.,;:!?'"()\[\]\-—]+$/.test(text)) {
              return <span key={idx}>{text}</span>
            }

            return (
              <span key={idx} css={styles.strongsInlineWord}>
                <span>{text}</span>
                <button
                  css={styles.strongsInlineNumber}
                  onClick={() => handleStrongsPress(strongs)}
                  data-strongs={strongs}
                >
                  {strongs}
                </button>
              </span>
            )
          })}
        </div>
      </div>
    )
  }

  // Render interlinear verse using BSB data with morphology
  // Full: Shows Strong's number, Hebrew/Greek word, and English
  // Compact: Shows only Hebrew/Greek word and English (no Strong's number)
  const renderBSBInterlinearVerse = (verse: BSBVerse) => {
    const isCompact = displayMode === 'interlinear-compact'
    const verseId = `${verse.b}.${verse.c}.${verse.v}`
    const indexEntry = bsbIndex.get(verseId)
    const morphData = indexEntry?.m || []

    // Build a map of Strong's number -> morphology entry for quick lookup
    const morphMap = new Map<string, BSBMorphEntry>()
    for (const m of morphData) {
      if (!morphMap.has(m.s)) {
        morphMap.set(m.s, m)
      }
    }

    // When Hebrew word order is enabled for OT, use morphData order (which is in Hebrew order)
    // Otherwise use verse.w order (English word order)
    if (useHebrewWordOrder && isHebrew && morphData.length > 0) {
      // Render using morphology data order (Hebrew word order)
      return (
        <div key={verse.v} css={styles.verseRow}>
          <span css={styles.verseNumber}>{verse.v}</span>
          <div css={[styles.strongsVerseContent, styles.hebrewWordOrder]}>
            {morphData.map((m, idx) => {
              // Find matching English text from verse.w
              const matchingWord = verse.w.find(([, strongs]) => strongs === m.s)
              const englishText = matchingWord ? matchingWord[0] : ''

              return (
                <button
                  key={idx}
                  css={[
                    styles.strongsWord,
                    styles.strongsWordWithCode,
                    isCompact && styles.strongsWordCompact,
                  ]}
                  onClick={() => handleStrongsPress(m.s)}
                  data-strongs={m.s}
                >
                  {/* Strong's number at top - only in full mode */}
                  {!isCompact && <span css={styles.strongsNumber}>{m.s}</span>}
                  {/* Hebrew original word from morphology */}
                  <span css={[styles.originalWord, isCompact && styles.originalWordCompact]}>
                    {m.l}
                  </span>
                  {/* English translation */}
                  {englishText && <span css={styles.strongsWordClickable}>{englishText}</span>}
                </button>
              )
            })}
          </div>
        </div>
      )
    }

    // Default: English word order
    return (
      <div key={verse.v} css={styles.verseRow}>
        <span css={styles.verseNumber}>{verse.v}</span>
        <div css={styles.strongsVerseContent}>
          {verse.w.map(([text, strongs], idx) => {
            // Skip whitespace and punctuation-only entries
            if (!strongs || /^[\s.,;:!?'"()\[\]\-—]+$/.test(text)) {
              return (
                <span key={idx} css={styles.interlinearSpace}>
                  {text}
                </span>
              )
            }

            const morphEntry = morphMap.get(strongs)
            const lexEntry = lexiconCache[strongs.toUpperCase()]
            // Use morphology lemma (original word) if available, fallback to lexicon
            const originalWord = morphEntry?.l || lexEntry?.word

            return (
              <button
                key={idx}
                css={[
                  styles.strongsWord,
                  styles.strongsWordWithCode,
                  isCompact && styles.strongsWordCompact,
                ]}
                onClick={() => handleStrongsPress(strongs)}
                data-strongs={strongs}
              >
                {/* Strong's number at top - only in full mode */}
                {!isCompact && <span css={styles.strongsNumber}>{strongs}</span>}
                {/* Hebrew/Greek original word */}
                {originalWord && (
                  <span css={[styles.originalWord, isCompact && styles.originalWordCompact]}>
                    {originalWord}
                  </span>
                )}
                {/* English translation */}
                <span css={styles.strongsWordClickable}>{text}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Render a section heading
  const renderHeading = (heading: BSBHeading) => {
    const isMainSection = heading.level === 's1'
    const isReference = heading.level === 'r'

    return (
      <div
        key={heading.id}
        css={[
          styles.sectionHeading,
          isMainSection && styles.sectionHeadingMain,
          isReference && styles.sectionHeadingRef,
        ]}
      >
        <span css={isReference ? styles.headingRefText : styles.headingText}>{heading.text}</span>
      </div>
    )
  }

  // Get headings that appear before a specific verse
  const getHeadingsBeforeVerse = (verseNum: number): BSBHeading[] => {
    return bsbHeadings.filter(h => h.before_v === verseNum)
  }

  // Render cross-references for a verse (shown as small links)
  const renderCrossRefs = (verseNum: number) => {
    const bookCode = bsbData?.book
    if (!bookCode) return null

    const verseId = `${bookCode}.${chapter}.${verseNum}`
    const indexEntry = bsbIndex.get(verseId)
    const crossRefs = indexEntry?.x || []

    if (crossRefs.length === 0) return null

    // Show first few cross-references
    const displayRefs = crossRefs.slice(0, 3)
    const hasMore = crossRefs.length > 3

    return (
      <div css={styles.crossRefContainer}>
        {displayRefs.map((ref, idx) => (
          <button
            key={idx}
            css={styles.crossRefLink}
            onClick={() => {
              // Parse reference and navigate
              const match = ref.match(/^([A-Z0-9]+)\.(\d+)\.(\d+)$/)
              if (match) {
                const refBookNum = getBookNumber(match[1])
                setBookNumber(refBookNum)
                setChapter(parseInt(match[2]))
              }
            }}
          >
            {ref.replace(/\./g, ' ').replace(/(\d+) (\d+)$/, '$1:$2')}
          </button>
        ))}
        {hasMore && <span css={styles.crossRefMore}>+{crossRefs.length - 3} more</span>}
      </div>
    )
  }

  // Render verse based on current display mode with headings
  const renderVerseContent = () => {
    if (!bsbData) return null

    const elements: JSX.Element[] = []

    for (const verse of bsbData.verses) {
      // Add headings before this verse
      const headings = getHeadingsBeforeVerse(verse.v)
      for (const heading of headings) {
        elements.push(renderHeading(heading))
      }

      // Render verse based on mode
      if (displayMode === 'strongs') {
        elements.push(renderBSBStrongsVerse(verse))
      } else if (displayMode === 'interlinear-compact' || displayMode === 'interlinear-full') {
        elements.push(renderBSBInterlinearVerse(verse))
      }

      // Add cross-references after verse (only in full interlinear mode)
      if (displayMode === 'interlinear-full') {
        const crossRefElement = renderCrossRefs(verse.v)
        if (crossRefElement) {
          elements.push(
            <div key={`xref-${verse.v}`} css={styles.crossRefRow}>
              {crossRefElement}
            </div>
          )
        }
      }
    }

    return elements
  }

  // Render lexicon bottom sheet
  const renderLexiconModal = () => {
    if (!lexiconEntry) return null

    const langType = selectedStrongs?.startsWith('H') ? 'Hebrew' : 'Greek'

    return (
      <>
        {/* Overlay */}
        <div
          css={[styles.bottomSheetOverlay, showLexicon && styles.bottomSheetOverlayVisible]}
          onClick={closeLexicon}
        />
        {/* Bottom sheet */}
        <div css={[styles.bottomSheet, showLexicon && styles.bottomSheetVisible]}>
          {/* Drag handle */}
          <div css={styles.bottomSheetHandle}>
            <div css={styles.bottomSheetHandleBar} />
          </div>

          <div css={styles.lexiconScrollView}>
            <div css={styles.lexiconHeader}>
              <div css={styles.lexiconBadgeRow}>
                <span
                  css={[
                    styles.lexiconBadge,
                    { backgroundColor: langType === 'Hebrew' ? colors.quart : colors.primary },
                  ]}
                >
                  {langType}
                </span>
                <span css={styles.lexiconStrongs}>{selectedStrongs}</span>
              </div>
              <button css={styles.lexiconCloseBtn} onClick={closeLexicon}>
                ✕
              </button>
            </div>

            <div css={styles.lexiconWord}>{lexiconEntry.word}</div>
            <div css={styles.lexiconTitleBorder} />

            {lexiconEntry.translit && (
              <div css={styles.lexiconTranslit}>{lexiconEntry.translit}</div>
            )}
            {lexiconEntry.pron && <div css={styles.lexiconPron}>/{lexiconEntry.pron}/</div>}

            {lexiconEntry.gloss && (
              <div css={styles.lexiconSection}>
                <div css={styles.lexiconSectionTitle}>Gloss</div>
                <div css={styles.lexiconGloss}>{lexiconEntry.gloss}</div>
              </div>
            )}

            {lexiconEntry.def && (
              <div css={styles.lexiconSection}>
                <div css={styles.lexiconSectionTitle}>Definition</div>
                <div css={styles.lexiconDef}>{lexiconEntry.def}</div>
              </div>
            )}

            {lexiconEntry.stepDef && (
              <div css={styles.lexiconSection}>
                <div css={styles.lexiconSectionTitle}>Extended Definition</div>
                <div css={styles.lexiconStepDef}>{lexiconEntry.stepDef}</div>
              </div>
            )}

            {/* Action buttons */}
            <div css={styles.lexiconActions}>
              <button css={styles.lexiconActionBtn} onClick={() => openStrongDetail()}>
                View Details
              </button>
              <button
                css={styles.lexiconActionBtn}
                onClick={() => openConcordance(selectedStrongs!)}
              >
                Concordance
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  // Book selector screen
  if (screen === 'bookSelector') {
    return (
      <div css={styles.container}>
        <div css={styles.header}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <span css={styles.headerTitle}>Select Book</span>
          <span css={styles.headerButton} />
        </div>
        <div css={styles.selectorList}>
          {books.map(book => (
            <button
              key={book.Numero}
              css={[styles.selectorItem, book.Numero === bookNumber && styles.selectorItemActive]}
              onClick={() => selectBook(book.Numero)}
            >
              <span
                css={[
                  styles.selectorItemText,
                  book.Numero === bookNumber && styles.selectorItemTextActive,
                ]}
              >
                {book.Nom}
              </span>
              <span css={styles.selectorItemMeta}>{book.Chapitres} chapters</span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Chapter selector screen
  if (screen === 'chapterSelector') {
    const chapters = Array.from({ length: currentBook.Chapitres }, (_, i) => i + 1)
    return (
      <div css={styles.container}>
        <div css={styles.header}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <span css={styles.headerTitle}>{currentBook.Nom}</span>
          <span css={styles.headerButton} />
        </div>
        <div css={styles.chapterGrid}>
          {chapters.map(ch => (
            <button
              key={ch}
              css={[styles.chapterItem, ch === chapter && styles.chapterItemActive]}
              onClick={() => selectChapter(ch)}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Translation selector screen
  if (screen === 'translationSelector') {
    return (
      <div css={styles.container}>
        <div css={styles.header}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <span css={styles.headerTitle}>Select Translation</span>
          <span css={styles.headerButton} />
        </div>
        <div css={styles.selectorList}>
          {availableTranslations.map(t => (
            <button
              key={t.id}
              css={[styles.selectorItem, t.id === translation && styles.selectorItemActive]}
              onClick={() => selectTranslation(t.id)}
            >
              <span
                css={[
                  styles.selectorItemText,
                  t.id === translation && styles.selectorItemTextActive,
                ]}
              >
                {t.shortName || t.id}
              </span>
              <span css={styles.selectorItemMeta}>
                {t.englishName} ({t.language})
              </span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // Theme selector screen
  if (screen === 'themeSelector') {
    return (
      <div css={styles.container}>
        <div css={styles.header}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <span css={styles.headerTitle}>Select Theme</span>
          <span css={styles.headerButton} />
        </div>
        <div css={styles.themeGrid}>
          {themeNames.map(name => {
            const t = themes[name]
            return (
              <button
                key={name}
                css={[styles.themeItem, name === themeName && styles.themeItemActive]}
                onClick={() => selectTheme(name)}
              >
                <div css={css({ display: 'flex', gap: 4, marginBottom: 8 })}>
                  <div
                    css={css({
                      width: 20,
                      height: 20,
                      borderRadius: 4,
                      backgroundColor: t.reverse,
                      border: `1px solid ${t.border}`,
                    })}
                  />
                  <div
                    css={css({
                      width: 20,
                      height: 20,
                      borderRadius: 4,
                      backgroundColor: t.primary,
                    })}
                  />
                  <div
                    css={css({
                      width: 20,
                      height: 20,
                      borderRadius: 4,
                      backgroundColor: t.default,
                    })}
                  />
                </div>
                <span
                  css={css({
                    fontSize: 14,
                    fontWeight: name === themeName ? 600 : 400,
                    color: colors.default,
                    textTransform: 'capitalize',
                  })}
                >
                  {name}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Concordance screen
  if (screen === 'concordance') {
    return (
      <div css={styles.container}>
        <div css={styles.header}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <span css={styles.headerTitle}>Concordance {concordanceStrong}</span>
          <span css={styles.headerButton} />
        </div>
        <div css={styles.concordanceContent}>
          {concordanceLoading && (
            <div css={styles.concordanceLoading}>
              Searching... Found {concordanceResults.length} verses
            </div>
          )}
          {concordanceResults.length === 0 && !concordanceLoading && (
            <div css={styles.concordanceEmpty}>No verses found</div>
          )}
          {concordanceResults.map((result, idx) => {
            const book = books.find(b => b.Numero === result.bookNumber)
            const bookName = book?.Nom || result.bookCode
            const textSnippet =
              result.text.length > 100 ? result.text.slice(0, 100) + '...' : result.text
            return (
              <button
                key={idx}
                css={styles.concordanceItem}
                onClick={() => {
                  setBookNumber(result.bookNumber)
                  setChapter(result.chapter)
                  setScreen('reader')
                }}
              >
                <div css={styles.concordanceRef}>
                  {bookName} {result.chapter}:{result.verse}
                </div>
                <div css={styles.concordanceText}>{textSnippet}</div>
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  // Strong's detail screen
  if (screen === 'strongDetail' && lexiconEntry) {
    const langType = selectedStrongs?.startsWith('H') ? 'Hebrew' : 'Greek'
    return (
      <div css={styles.container}>
        <div css={styles.detailedHeader}>
          <button css={styles.headerButton} onClick={() => setScreen('reader')}>
            ← Back
          </button>
          <div css={styles.detailedHeaderContent}>
            <span css={styles.detailedHeaderTitle}>{lexiconEntry.word}</span>
            {lexiconEntry.translit && (
              <span css={styles.detailedHeaderSubtitle}>{lexiconEntry.translit}</span>
            )}
          </div>
          <span
            css={[
              styles.lexiconBadge,
              { backgroundColor: langType === 'Hebrew' ? colors.quart : colors.primary },
            ]}
          >
            {langType}
          </span>
        </div>
        <div css={styles.detailedTitleBorder} />

        <div css={styles.strongDetailContent}>
          <div css={styles.strongDetailCode}>{selectedStrongs}</div>

          {lexiconEntry.pron && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>Pronunciation</div>
              <div css={styles.strongDetailValue}>/{lexiconEntry.pron}/</div>
            </div>
          )}

          {lexiconEntry.gloss && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>Gloss</div>
              <div css={styles.strongDetailGloss}>{lexiconEntry.gloss}</div>
            </div>
          )}

          {lexiconEntry.morph && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>Morphology</div>
              <div css={styles.strongDetailMorph}>{lexiconEntry.morph}</div>
            </div>
          )}

          {lexiconEntry.def && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>Definition</div>
              <div css={styles.strongDetailDef}>{lexiconEntry.def}</div>
            </div>
          )}

          {lexiconEntry.stepDef && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>Extended Definition</div>
              <div css={styles.strongDetailStepDef}>{lexiconEntry.stepDef}</div>
            </div>
          )}

          {lexiconEntry.kjv && (
            <div css={styles.strongDetailSection}>
              <div css={styles.strongDetailLabel}>KJV Translations</div>
              <div css={styles.strongDetailKjv}>{lexiconEntry.kjv}</div>
            </div>
          )}

          <button css={styles.concordanceBtn} onClick={() => openConcordance(selectedStrongs!)}>
            View Concordance
          </button>
        </div>
      </div>
    )
  }

  // Main reader view
  return (
    <div css={styles.container}>
      {renderLexiconModal()}

      {/* Header */}
      <div css={styles.header}>
        <button css={styles.headerButton} onClick={() => setScreen('bookSelector')}>
          {currentBook.Nom}
        </button>
        <button css={styles.headerChapter} onClick={() => setScreen('chapterSelector')}>
          Chapter {chapter}
        </button>
        <button css={styles.headerButton} onClick={() => setScreen('translationSelector')}>
          {translation}
        </button>
      </div>

      {/* Toolbar */}
      <div css={styles.toolbar}>
        <div css={styles.dropdownContainer} data-dropdown>
          <button
            css={[styles.dropdownBtn, displayMode !== 'text' && styles.dropdownBtnActive]}
            onClick={() => setShowModeDropdown(!showModeDropdown)}
          >
            {displayModeLabels[displayMode]}
            <span css={styles.dropdownArrow}>{showModeDropdown ? '▲' : '▼'}</span>
          </button>
          {showModeDropdown && (
            <div css={styles.dropdownMenu}>
              {(Object.keys(displayModeLabels) as DisplayMode[]).map(mode => (
                <button
                  key={mode}
                  css={[styles.dropdownItem, displayMode === mode && styles.dropdownItemActive]}
                  onClick={() => {
                    setDisplayMode(mode)
                    setShowModeDropdown(false)
                  }}
                >
                  {displayModeLabels[mode]}
                </button>
              ))}
            </div>
          )}
        </div>
        {needsBsbData && bsbLoading && <span css={styles.loadingSpinner}>Loading...</span>}
        {/* Hebrew word order toggle - only for OT interlinear modes */}
        {isHebrew &&
          (displayMode === 'interlinear-compact' || displayMode === 'interlinear-full') && (
            <button
              css={[styles.wordOrderToggle, useHebrewWordOrder && styles.wordOrderToggleActive]}
              onClick={() => setUseHebrewWordOrder(!useHebrewWordOrder)}
              title={useHebrewWordOrder ? 'Hebrew word order' : 'English word order'}
            >
              {useHebrewWordOrder ? '← עב' : 'EN →'}
            </button>
          )}
        <div css={css({ flex: 1 })} />
        <button css={styles.themeBtn} onClick={() => setScreen('themeSelector')}>
          Theme
        </button>
      </div>

      {/* Content with swipe */}
      <div
        ref={contentRef}
        css={styles.versesContainer}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {loading ? (
          <div css={styles.loadingContainer}>
            <div css={styles.loadingText}>Loading...</div>
          </div>
        ) : error ? (
          <div css={styles.errorContainer}>
            <div css={styles.errorText}>{error}</div>
            <button css={styles.retryButton} onClick={() => setLoading(true)}>
              Retry
            </button>
          </div>
        ) : needsBsbData ? (
          bsbData ? (
            renderVerseContent()
          ) : (
            <div css={styles.loadingContainer}>
              <div css={styles.loadingText}>Loading...</div>
            </div>
          )
        ) : (
          verses.map(verse => (
            <div key={verse.Verset} css={styles.verseRow}>
              <span css={styles.verseNumber}>{verse.Verset}</span>
              <span css={styles.verseText}>{verse.Texte}</span>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div css={styles.footer}>
        <button
          css={[styles.navButton, bookNumber === 1 && chapter === 1 && styles.navButtonDisabled]}
          onClick={goToPrevChapter}
          disabled={bookNumber === 1 && chapter === 1}
        >
          ← Previous
        </button>
        <span css={styles.footerInfo}>
          {chapter} / {currentBook.Chapitres}
        </span>
        <button
          css={[
            styles.navButton,
            bookNumber === 66 && chapter === currentBook.Chapitres && styles.navButtonDisabled,
          ]}
          onClick={goToNextChapter}
          disabled={bookNumber === 66 && chapter === currentBook.Chapitres}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

// Dynamic styles based on theme
const createStyles = (colors: ThemeColors) => ({
  container: css({
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: colors.lightGrey,
    color: colors.default,
  }),
  header: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.border}`,
    backgroundColor: colors.reverse,
    minHeight: 54,
  }),
  headerButton: css({
    minWidth: 70,
    fontSize: 15,
    color: colors.primary,
    fontWeight: 500,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    padding: '4px 0',
    '&:hover': { opacity: 0.8 },
  }),
  headerChapter: css({
    fontSize: 17,
    fontWeight: 600,
    color: colors.default,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 4,
    '&:hover': { backgroundColor: colors.lightPrimary },
  }),
  headerTitle: css({
    fontSize: 17,
    fontWeight: 600,
    color: colors.default,
  }),
  toolbar: css({
    display: 'flex',
    alignItems: 'center',
    padding: '8px 16px',
    backgroundColor: colors.reverse,
    borderBottom: `1px solid ${colors.border}`,
    gap: 10,
  }),
  themeBtn: css({
    padding: '6px 14px',
    borderRadius: 16,
    backgroundColor: colors.lightGrey,
    color: colors.tertiary,
    fontSize: 13,
    fontWeight: 500,
    border: `1px solid ${colors.border}`,
    cursor: 'pointer',
    '&:hover': { backgroundColor: colors.lightPrimary },
  }),
  // Dropdown styles
  dropdownContainer: css({
    position: 'relative',
  }),
  dropdownBtn: css({
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 12px',
    borderRadius: 16,
    backgroundColor: colors.lightGrey,
    color: colors.tertiary,
    fontSize: 13,
    fontWeight: 500,
    border: `1px solid ${colors.border}`,
    cursor: 'pointer',
    '&:hover': { backgroundColor: colors.lightPrimary },
  }),
  dropdownBtnActive: css({
    backgroundColor: colors.lightPrimary,
    color: colors.primary,
    borderColor: colors.primary,
  }),
  dropdownArrow: css({
    fontSize: 8,
    marginLeft: 2,
  }),
  dropdownMenu: css({
    position: 'absolute',
    top: '100%',
    left: 0,
    marginTop: 4,
    backgroundColor: colors.reverse,
    borderRadius: 8,
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    border: `1px solid ${colors.border}`,
    overflow: 'hidden',
    zIndex: 100,
    minWidth: 160,
  }),
  dropdownItem: css({
    display: 'block',
    width: '100%',
    padding: '10px 14px',
    fontSize: 13,
    color: colors.default,
    backgroundColor: 'transparent',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
    '&:hover': { backgroundColor: colors.lightGrey },
  }),
  dropdownItemActive: css({
    backgroundColor: colors.lightPrimary,
    color: colors.primary,
    fontWeight: 600,
  }),
  loadingSpinner: css({
    fontSize: 12,
    color: colors.darkGrey,
  }),
  // Word order toggle button
  wordOrderToggle: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 10px',
    borderRadius: 12,
    backgroundColor: colors.lightGrey,
    color: colors.tertiary,
    fontSize: 12,
    fontWeight: 600,
    border: `1px solid ${colors.border}`,
    cursor: 'pointer',
    minWidth: 52,
    '&:hover': { backgroundColor: colors.lightPrimary },
  }),
  wordOrderToggleActive: css({
    backgroundColor: colors.lightPrimary,
    color: colors.primary,
    borderColor: colors.primary,
  }),
  versesContainer: css({
    flex: 1,
    overflow: 'auto',
    padding: 16,
    touchAction: 'pan-y',
  }),
  loadingContainer: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  }),
  loadingText: css({
    fontSize: 16,
    color: colors.darkGrey,
  }),
  errorContainer: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 16,
  }),
  errorText: css({
    fontSize: 16,
    color: colors.quart,
    textAlign: 'center',
  }),
  retryButton: css({
    backgroundColor: colors.primary,
    color: '#fff',
    padding: '10px 20px',
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
  }),
  verseRow: css({
    display: 'flex',
    marginBottom: 12,
  }),
  verseNumber: css({
    width: 30,
    fontSize: 12,
    color: colors.darkGrey,
    fontWeight: 600,
    paddingTop: 3,
    flexShrink: 0,
  }),
  verseText: css({
    flex: 1,
    fontSize: 17,
    lineHeight: 1.65,
    color: colors.default,
  }),
  strongsVerseContent: css({
    flex: 1,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 3,
  }),
  hebrewWordOrder: css({
    direction: 'ltr',
    justifyContent: 'flex-start',
  }),
  // Inline Strong's numbers mode
  strongsInlineContent: css({
    flex: 1,
    lineHeight: 1.8,
  }),
  strongsInlineWord: css({
    display: 'inline',
  }),
  strongsInlineNumber: css({
    display: 'inline',
    padding: '1px 4px',
    marginLeft: 1,
    marginRight: 2,
    fontSize: 10,
    fontWeight: 600,
    color: colors.primary,
    backgroundColor: colors.lightPrimary,
    borderRadius: 3,
    border: 'none',
    cursor: 'pointer',
    verticalAlign: 'super',
    '&:hover': {
      backgroundColor: colors.primary,
      color: '#fff',
    },
  }),
  strongsWord: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2px 3px',
    background: 'none',
    border: 'none',
    cursor: 'default',
    marginBottom: 6,
  }),
  strongsWordWithCode: css({
    backgroundColor: colors.lightPrimary,
    borderRadius: 4,
    padding: '3px 5px',
    cursor: 'pointer',
    transition: 'all 0.15s',
    '&:hover': {
      backgroundColor: colors.primary,
      '& span:first-of-type': { color: '#fff' },
      '& span:last-of-type': { color: 'rgba(255,255,255,0.7)' },
    },
  }),
  strongsWordText: css({
    fontSize: 15,
    color: colors.default,
  }),
  strongsWordClickable: css({
    color: colors.primary,
  }),
  strongsNumber: css({
    fontSize: 9,
    color: colors.tertiary,
    fontWeight: 600,
    opacity: 0.5,
  }),
  originalWord: css({
    fontSize: 16,
    color: colors.primary,
    fontWeight: 500,
    marginTop: 2,
  }),
  originalWordCompact: css({
    fontSize: 14,
    marginTop: 0,
  }),
  strongsWordCompact: css({
    padding: '2px 4px',
    marginBottom: 4,
  }),
  interlinearSpace: css({
    display: 'inline',
    fontSize: 15,
    color: colors.default,
  }),
  // Section headings
  sectionHeading: css({
    paddingLeft: 30, // Align with verse text (same as verseNumber width)
    paddingTop: 16,
    paddingBottom: 8,
  }),
  sectionHeadingMain: css({
    paddingTop: 24,
    paddingBottom: 12,
  }),
  sectionHeadingRef: css({
    paddingTop: 4,
    paddingBottom: 12,
  }),
  headingText: css({
    fontSize: 18,
    fontWeight: 700,
    color: colors.default,
    lineHeight: 1.3,
  }),
  headingRefText: css({
    fontSize: 13,
    fontStyle: 'italic',
    color: colors.tertiary,
  }),
  // Cross-references
  crossRefRow: css({
    paddingLeft: 30,
    paddingBottom: 8,
  }),
  crossRefContainer: css({
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  }),
  crossRefLink: css({
    padding: '2px 6px',
    fontSize: 11,
    fontWeight: 500,
    color: colors.tertiary,
    backgroundColor: colors.lightGrey,
    border: `1px solid ${colors.border}`,
    borderRadius: 4,
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: colors.lightPrimary,
      color: colors.primary,
      borderColor: colors.primary,
    },
  }),
  crossRefMore: css({
    fontSize: 11,
    color: colors.darkGrey,
    fontStyle: 'italic',
  }),
  footer: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    borderTop: `1px solid ${colors.border}`,
    backgroundColor: colors.reverse,
  }),
  navButton: css({
    padding: '8px 14px',
    fontSize: 15,
    color: colors.primary,
    fontWeight: 500,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    '&:hover': { opacity: 0.8 },
  }),
  navButtonDisabled: css({
    opacity: 0.3,
    cursor: 'not-allowed',
  }),
  footerInfo: css({
    fontSize: 14,
    color: colors.darkGrey,
  }),
  selectorList: css({
    flex: 1,
    overflow: 'auto',
  }),
  selectorItem: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
    padding: '14px 20px',
    borderBottom: `1px solid ${colors.border}`,
    backgroundColor: colors.reverse,
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    '&:hover': { backgroundColor: colors.lightGrey },
  }),
  selectorItemActive: css({
    backgroundColor: colors.lightPrimary,
  }),
  selectorItemText: css({
    fontSize: 16,
    color: colors.default,
    fontWeight: 500,
  }),
  selectorItemTextActive: css({
    color: colors.primary,
  }),
  selectorItemMeta: css({
    fontSize: 13,
    color: colors.darkGrey,
    marginTop: 3,
  }),
  chapterGrid: css({
    display: 'flex',
    flexWrap: 'wrap',
    padding: 16,
    gap: 8,
    overflow: 'auto',
  }),
  chapterItem: css({
    width: 50,
    height: 45,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    color: colors.default,
    backgroundColor: colors.reverse,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    cursor: 'pointer',
    '&:hover': { backgroundColor: colors.lightPrimary },
  }),
  chapterItemActive: css({
    color: colors.primary,
    fontWeight: 700,
    backgroundColor: colors.lightPrimary,
    borderColor: colors.primary,
  }),
  themeGrid: css({
    display: 'flex',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
    overflow: 'auto',
  }),
  themeItem: css({
    width: 100,
    padding: 12,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: colors.reverse,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    cursor: 'pointer',
    '&:hover': { borderColor: colors.primary },
  }),
  themeItemActive: css({
    borderColor: colors.primary,
    borderWidth: 2,
  }),
  // Bottom sheet styles
  bottomSheetOverlay: css({
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0)',
    zIndex: 999,
    pointerEvents: 'none',
    transition: 'background-color 0.3s ease',
  }),
  bottomSheetOverlayVisible: css({
    backgroundColor: 'rgba(0,0,0,0.4)',
    pointerEvents: 'auto',
  }),
  bottomSheet: css({
    position: 'fixed',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.reverse,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '70%',
    zIndex: 1000,
    transform: 'translateY(100%)',
    transition: 'transform 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
  }),
  bottomSheetVisible: css({
    transform: 'translateY(0)',
  }),
  bottomSheetHandle: css({
    display: 'flex',
    justifyContent: 'center',
    padding: '12px 0 8px',
  }),
  bottomSheetHandleBar: css({
    width: 36,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  }),
  lexiconScrollView: css({
    display: 'flex',
    flexDirection: 'column',
    padding: '0 20px 20px',
    overflow: 'auto',
    flex: 1,
  }),
  lexiconHeader: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  }),
  lexiconBadgeRow: css({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  }),
  lexiconBadge: css({
    padding: '2px 8px',
    borderRadius: 10,
    fontSize: 10,
    fontWeight: 600,
    color: '#fff',
  }),
  lexiconStrongs: css({
    fontSize: 13,
    fontWeight: 600,
    color: colors.tertiary,
  }),
  lexiconCloseBtn: css({
    padding: 4,
    fontSize: 18,
    color: colors.darkGrey,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  }),
  lexiconWord: css({
    fontSize: 28,
    fontWeight: 600,
    color: colors.primary,
    marginBottom: 4,
  }),
  lexiconTitleBorder: css({
    width: 35,
    height: 3,
    backgroundColor: colors.primary,
    marginBottom: 10,
  }),
  lexiconTranslit: css({
    fontSize: 16,
    color: colors.tertiary,
    fontStyle: 'italic',
  }),
  lexiconPron: css({
    fontSize: 14,
    color: colors.darkGrey,
    marginBottom: 12,
  }),
  lexiconSection: css({
    marginTop: 12,
  }),
  lexiconSectionTitle: css({
    fontSize: 11,
    fontWeight: 700,
    color: colors.darkGrey,
    textTransform: 'uppercase',
    marginBottom: 3,
  }),
  lexiconGloss: css({
    fontSize: 16,
    fontWeight: 600,
    color: colors.primary,
  }),
  lexiconDef: css({
    fontSize: 15,
    color: colors.default,
    lineHeight: 1.5,
  }),
  lexiconStepDef: css({
    fontSize: 13,
    color: colors.tertiary,
    lineHeight: 1.5,
    maxHeight: 120,
    overflow: 'auto',
  }),
  lexiconActions: css({
    display: 'flex',
    gap: 10,
    marginTop: 16,
    paddingTop: 12,
    borderTop: `1px solid ${colors.border}`,
  }),
  lexiconActionBtn: css({
    flex: 1,
    padding: '10px 12px',
    fontSize: 13,
    fontWeight: 600,
    color: colors.primary,
    backgroundColor: colors.lightPrimary,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    '&:hover': { opacity: 0.9 },
  }),
  // Detailed header for Strong's detail
  detailedHeader: css({
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    backgroundColor: colors.reverse,
    gap: 12,
  }),
  detailedHeaderContent: css({
    flex: 1,
  }),
  detailedHeaderTitle: css({
    fontSize: 20,
    fontWeight: 600,
    color: colors.default,
  }),
  detailedHeaderSubtitle: css({
    fontSize: 14,
    color: colors.darkGrey,
  }),
  detailedTitleBorder: css({
    width: 35,
    height: 3,
    backgroundColor: colors.primary,
    marginLeft: 16,
  }),
  strongDetailContent: css({
    flex: 1,
    overflow: 'auto',
    padding: 20,
  }),
  strongDetailCode: css({
    fontSize: 14,
    fontWeight: 600,
    color: colors.tertiary,
    marginBottom: 16,
  }),
  strongDetailSection: css({
    marginBottom: 16,
  }),
  strongDetailLabel: css({
    fontSize: 12,
    fontWeight: 700,
    color: colors.darkGrey,
    textTransform: 'uppercase',
    marginBottom: 4,
  }),
  strongDetailValue: css({
    fontSize: 16,
    color: colors.default,
  }),
  strongDetailGloss: css({
    fontSize: 18,
    fontWeight: 600,
    color: colors.primary,
  }),
  strongDetailMorph: css({
    fontSize: 14,
    color: colors.tertiary,
    fontFamily: 'monospace',
  }),
  strongDetailDef: css({
    fontSize: 16,
    color: colors.default,
    lineHeight: 1.5,
  }),
  strongDetailStepDef: css({
    fontSize: 14,
    color: colors.tertiary,
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap',
  }),
  strongDetailKjv: css({
    fontSize: 14,
    color: colors.tertiary,
    lineHeight: 1.5,
  }),
  concordanceBtn: css({
    width: '100%',
    padding: '14px',
    fontSize: 15,
    fontWeight: 600,
    color: '#fff',
    backgroundColor: colors.primary,
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    marginTop: 20,
    '&:hover': { opacity: 0.9 },
  }),
  // Concordance screen
  concordanceContent: css({
    flex: 1,
    overflow: 'auto',
  }),
  concordanceLoading: css({
    padding: 20,
    textAlign: 'center',
    color: colors.tertiary,
    fontSize: 14,
  }),
  concordanceEmpty: css({
    padding: 40,
    textAlign: 'center',
    color: colors.darkGrey,
    fontSize: 16,
  }),
  concordanceItem: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
    padding: '12px 20px',
    borderBottom: `1px solid ${colors.border}`,
    backgroundColor: colors.reverse,
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    '&:hover': { backgroundColor: colors.lightGrey },
  }),
  concordanceRef: css({
    fontSize: 15,
    fontWeight: 600,
    color: colors.primary,
    marginBottom: 4,
  }),
  concordanceText: css({
    fontSize: 14,
    color: colors.tertiary,
    lineHeight: 1.4,
  }),
})
