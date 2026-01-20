// Web stub for react-native-localize

export type Locale = {
  languageCode: string
  countryCode?: string
  languageTag: string
  isRTL: boolean
}

export type NumberFormatSettings = {
  decimalSeparator: string
  groupingSeparator: string
}

export type CalendarType = 'gregorian' | 'japanese' | 'buddhist'

export type TemperatureUnit = 'celsius' | 'fahrenheit'

const getBrowserLocale = (): string => {
  if (typeof navigator !== 'undefined') {
    return navigator.language || (navigator as any).userLanguage || 'en-US'
  }
  return 'en-US'
}

const parseLocale = (localeTag: string): Locale => {
  const parts = localeTag.split('-')
  const languageCode = parts[0].toLowerCase()
  const countryCode = parts[1]?.toUpperCase()

  // RTL languages
  const rtlLanguages = ['ar', 'he', 'fa', 'ur', 'yi']

  return {
    languageCode,
    countryCode,
    languageTag: localeTag,
    isRTL: rtlLanguages.includes(languageCode),
  }
}

export function getLocales(): Locale[] {
  if (typeof navigator !== 'undefined' && navigator.languages) {
    return navigator.languages.map(parseLocale)
  }
  return [parseLocale(getBrowserLocale())]
}

export function getNumberFormatSettings(): NumberFormatSettings {
  const locale = getBrowserLocale()
  const formatter = new Intl.NumberFormat(locale)
  const parts = formatter.formatToParts(1234.5)

  return {
    decimalSeparator: parts.find(p => p.type === 'decimal')?.value || '.',
    groupingSeparator: parts.find(p => p.type === 'group')?.value || ',',
  }
}

export function getCurrencies(): string[] {
  return ['USD', 'EUR', 'GBP', 'JPY', 'CNY']
}

export function getCountry(): string {
  const locales = getLocales()
  return locales[0]?.countryCode || 'US'
}

export function getCalendar(): CalendarType {
  return 'gregorian'
}

export function getTemperatureUnit(): TemperatureUnit {
  const country = getCountry()
  return ['US', 'BS', 'KY', 'LR', 'PW', 'FM', 'MH'].includes(country) ? 'fahrenheit' : 'celsius'
}

export function getTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
}

export function uses24HourClock(): boolean {
  const locale = getBrowserLocale()
  const formatter = new Intl.DateTimeFormat(locale, { hour: 'numeric' })
  const parts = formatter.formatToParts(new Date())
  return !parts.some(p => p.type === 'dayPeriod')
}

export function usesMetricSystem(): boolean {
  const country = getCountry()
  return !['US', 'LR', 'MM'].includes(country)
}

export function usesAutoDateAndTime(): boolean {
  return true
}

export function usesAutoTimeZone(): boolean {
  return true
}

export function addEventListener(type: string, handler: () => void): { remove: () => void } {
  // No equivalent event on web - locale changes require page reload
  return { remove: () => {} }
}

export function findBestLanguageTag(languageTags: string[]): { languageTag: string; isRTL: boolean } | undefined {
  const locales = getLocales()

  for (const locale of locales) {
    // Exact match
    if (languageTags.includes(locale.languageTag)) {
      return { languageTag: locale.languageTag, isRTL: locale.isRTL }
    }
    // Language code match
    const match = languageTags.find(tag => tag.startsWith(locale.languageCode))
    if (match) {
      return { languageTag: match, isRTL: locale.isRTL }
    }
  }

  return undefined
}

export default {
  getLocales,
  getNumberFormatSettings,
  getCurrencies,
  getCountry,
  getCalendar,
  getTemperatureUnit,
  getTimeZone,
  uses24HourClock,
  usesMetricSystem,
  usesAutoDateAndTime,
  usesAutoTimeZone,
  addEventListener,
  findBestLanguageTag,
}
