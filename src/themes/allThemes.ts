// All theme color definitions for the web app

export type ThemeColors = {
  default: string
  reverse: string
  border: string
  lightGrey: string
  grey: string
  darkGrey: string
  primary: string
  lightPrimary: string
  secondary: string
  tertiary: string
  quart: string
  success: string
}

export const themes: Record<string, ThemeColors> = {
  default: {
    default: 'rgb(0,0,0)',
    reverse: 'rgb(255,255,255)',
    border: 'rgb(230,230,230)',
    lightGrey: '#F4F7FF',
    grey: 'rgb(78,79,79)',
    darkGrey: 'rgba(0,0,0,0.5)',
    primary: 'rgb(89,131,240)',
    lightPrimary: 'rgb(233, 243, 252)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(98,113,122)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  sepia: {
    default: 'rgb(72,54,35)',
    reverse: 'rgb(245,242,227)',
    border: '#E1DDCA',
    lightGrey: '#ebded1',
    grey: 'rgb(171, 138, 106)',
    darkGrey: 'rgba(72,54,35,0.5)',
    primary: 'rgb(125,123,168)',
    lightPrimary: 'rgb(228, 228, 245)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(98,113,122)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  dark: {
    default: 'rgb(200,200,200)',
    reverse: 'rgb(18,45,66)',
    border: '#253e51',
    lightGrey: 'rgb(30, 61, 82)',
    grey: 'rgb(150,150,150)',
    darkGrey: 'rgba(255, 255, 255, 0.5)',
    primary: 'rgb(14,211,185)',
    lightPrimary: 'rgba(14, 211, 185, 0.5)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(166,190,204)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  black: {
    default: 'rgb(200,200,200)',
    reverse: 'rgb(0,0,0)',
    border: '#272727',
    lightGrey: 'rgb(20, 20, 20)',
    grey: 'rgb(150,150,150)',
    darkGrey: 'rgba(255, 255, 255, 0.5)',
    primary: 'rgb(89,131,240)',
    lightPrimary: 'rgba(89,131,240, 0.3)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(166,190,204)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  night: {
    default: 'rgb(198,225,255)',
    reverse: 'rgb(0,50,100)',
    border: '#164778',
    lightGrey: 'rgb(17, 69, 120)',
    grey: 'rgb(150,170,187)',
    darkGrey: 'rgba(198,225,255,0.5)',
    primary: 'rgb(14,211,185)',
    lightPrimary: 'rgba(14, 211, 185, 0.5)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(160,220,255)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  nature: {
    default: 'rgb(27, 108, 50)',
    reverse: 'rgb(253,255,253)',
    border: '#DEEFDE',
    lightGrey: '#EAF9EC',
    grey: 'rgb(41,70,50)',
    darkGrey: 'rgba(27, 108, 50,0.5)',
    primary: 'rgb(211,78,110)',
    lightPrimary: 'rgba(211,78,110, 0.2)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(98,113,122)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  sunset: {
    default: 'rgb(103, 87, 124)',
    reverse: '#FFFAF8',
    border: '#F5E8E2',
    lightGrey: '#FAE7DF',
    grey: 'rgb(68,60,80)',
    darkGrey: 'rgba(103, 87, 124,0.5)',
    primary: 'rgb(200,148,186)',
    lightPrimary: 'rgb(246, 202, 216)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(98,113,122)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
  mauve: {
    default: 'rgb(228,194,225)',
    reverse: 'rgb(51,4,46)',
    border: 'rgb(72, 19, 66)',
    lightGrey: 'rgb(66, 14, 60)',
    grey: 'rgb(180,150,175)',
    darkGrey: 'rgba(228,194,225,0.5)',
    primary: 'rgb(14,211,185)',
    lightPrimary: 'rgba(14, 211, 185, 0.5)',
    secondary: 'rgb(255,188,0)',
    tertiary: 'rgb(200,170,195)',
    quart: 'rgb(194,40,57)',
    success: '#2ecc71',
  },
}

export const themeNames = Object.keys(themes) as Array<keyof typeof themes>
