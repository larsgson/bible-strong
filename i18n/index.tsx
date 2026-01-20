import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const enTranslation = require('./locales/en/translation.json')
const enBooksTranslation = require('./locales/en/translation_book.json')
const frTranslation = require('./locales/fr/translation.json')
const frBooksTranslation = require('./locales/fr/translation_book.json')

const resources = {
  en: {
    translation: { ...enTranslation, ...enBooksTranslation },
  },
  fr: {
    translation: { ...frTranslation, ...frBooksTranslation },
  },
}

// Get browser language or default to French
const getBrowserLanguage = (): string => {
  if (typeof navigator !== 'undefined') {
    const lang = navigator.language?.split('-')[0]
    if (lang === 'en' || lang === 'fr') {
      return lang
    }
  }
  return 'fr'
}

const defaultLanguage = getBrowserLanguage()

// Simple localStorage-based language detector for web
const languageDetector = {
  type: 'languageDetector' as const,
  async: true,
  init: () => {},
  detect: (callback: (lang: string) => void) => {
    try {
      if (typeof localStorage !== 'undefined') {
        const savedLang = localStorage.getItem('lang')
        if (savedLang) {
          callback(savedLang)
          return
        }
      }
      callback(defaultLanguage)
    } catch (error) {
      callback(defaultLanguage)
    }
  },
  cacheUserLanguage: (language: string) => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('lang', language)
      }
    } catch (error) {
      // Ignore storage errors
    }
  },
}

export const setI18n = async () =>
  await i18n
    .use(initReactI18next)
    // @ts-ignore
    .use(languageDetector)
    .init({
      resources,
      fallbackLng: 'fr',
      keySeparator: false,
      interpolation: {
        escapeValue: false,
      },
      cleanCode: true,
    })

import type { ActiveLanguage } from '~helpers/languageUtils'
import { DEFAULT_LANGUAGE, isActiveLanguage } from '~helpers/languageUtils'

/**
 * Get the current language code
 */
export const getLanguage = (): ActiveLanguage => {
  const lang = i18n.language || defaultLanguage
  return isActiveLanguage(lang) ? lang : DEFAULT_LANGUAGE
}

/**
 * @deprecated Use getLanguage() instead
 */
export const getLangIsFr = () => getLanguage() === 'fr'

export default i18n
