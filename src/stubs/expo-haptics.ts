// Web stub for expo-haptics
// Uses Vibration API where available

export enum ImpactFeedbackStyle {
  Light = 'light',
  Medium = 'medium',
  Heavy = 'heavy',
  Soft = 'soft',
  Rigid = 'rigid',
}

export enum NotificationFeedbackType {
  Success = 'success',
  Warning = 'warning',
  Error = 'error',
}

export async function impactAsync(style?: ImpactFeedbackStyle): Promise<void> {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const duration = style === ImpactFeedbackStyle.Heavy ? 50 : style === ImpactFeedbackStyle.Medium ? 30 : 15
    navigator.vibrate(duration)
  }
}

export async function notificationAsync(type?: NotificationFeedbackType): Promise<void> {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    const pattern = type === NotificationFeedbackType.Error ? [50, 50, 50] : type === NotificationFeedbackType.Warning ? [30, 30] : [20]
    navigator.vibrate(pattern)
  }
}

export async function selectionAsync(): Promise<void> {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(10)
  }
}

export default { impactAsync, notificationAsync, selectionAsync, ImpactFeedbackStyle, NotificationFeedbackType }
