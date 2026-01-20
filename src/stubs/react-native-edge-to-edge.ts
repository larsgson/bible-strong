// Web stub for react-native-edge-to-edge
import React from 'react'

export type SystemBarsStyle = 'light' | 'dark' | 'auto'

export type SystemBarsProps = {
  style?: SystemBarsStyle
  hidden?: boolean
}

export type SystemBarsEntry = {
  style: SystemBarsStyle
}

// No-op component for web
export const SystemBars: React.FC<SystemBarsProps> & {
  pushStackEntry: (entry: SystemBarsEntry) => void
  popStackEntry: (entry: SystemBarsEntry) => void
} = ({ children }) => {
  return children ? React.createElement(React.Fragment, null, children) : null
}

SystemBars.pushStackEntry = (entry: SystemBarsEntry) => {
  // Could update document theme-color meta tag here
  if (typeof document !== 'undefined') {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta && entry.style) {
      // Optionally adjust theme color based on style
    }
  }
}

SystemBars.popStackEntry = (entry: SystemBarsEntry) => {}

export default { SystemBars }
