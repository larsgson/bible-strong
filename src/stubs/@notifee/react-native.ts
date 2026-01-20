// Web stub for @notifee/react-native

export enum EventType {
  DISMISSED = 0,
  PRESS = 1,
  ACTION_PRESS = 2,
  DELIVERED = 3,
  APP_BLOCKED = 4,
  CHANNEL_BLOCKED = 5,
  CHANNEL_GROUP_BLOCKED = 6,
  TRIGGER_NOTIFICATION_CREATED = 7,
}

export enum AndroidImportance {
  DEFAULT = 3,
  HIGH = 4,
  LOW = 2,
  MIN = 1,
  NONE = 0,
}

export enum TriggerType {
  TIMESTAMP = 0,
  INTERVAL = 1,
}

export type Notification = {
  id?: string
  title?: string
  body?: string
  data?: Record<string, any>
  android?: any
  ios?: any
}

export type Trigger = {
  type: TriggerType
  timestamp?: number
  repeatFrequency?: number
  alarmManager?: any
}

const notifee = {
  displayNotification: async (notification: Notification) => {
    console.log('[Web Stub] Notifee: displayNotification', notification.title)
    // Could use Web Notifications API here
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(notification.title || '', { body: notification.body })
      }
    }
    return notification.id || 'stub-notification-id'
  },

  createTriggerNotification: async (notification: Notification, trigger: Trigger) => {
    console.log('[Web Stub] Notifee: createTriggerNotification', notification.title)
    return notification.id || 'stub-notification-id'
  },

  cancelNotification: async (notificationId: string) => {
    console.log('[Web Stub] Notifee: cancelNotification', notificationId)
  },

  cancelAllNotifications: async () => {
    console.log('[Web Stub] Notifee: cancelAllNotifications')
  },

  getTriggerNotificationIds: async () => {
    return []
  },

  getTriggerNotifications: async () => {
    return []
  },

  createChannel: async (channel: any) => {
    console.log('[Web Stub] Notifee: createChannel', channel.id)
    return channel.id
  },

  createChannelGroup: async (group: any) => {
    return group.id
  },

  deleteChannel: async (channelId: string) => {},

  getChannels: async () => [],

  requestPermission: async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission()
      return { authorizationStatus: permission === 'granted' ? 1 : 0 }
    }
    return { authorizationStatus: 0 }
  },

  getNotificationSettings: async () => ({
    authorizationStatus: 1,
  }),

  onForegroundEvent: (callback: (event: { type: EventType; detail: any }) => void) => {
    return () => {}
  },

  onBackgroundEvent: (callback: (event: { type: EventType; detail: any }) => Promise<void>) => {},

  setBadgeCount: async (count: number) => {},

  getBadgeCount: async () => 0,

  incrementBadgeCount: async (incrementBy?: number) => {},

  decrementBadgeCount: async (decrementBy?: number) => {},
}

export { TriggerType as TimestampTrigger, TriggerType as IntervalTrigger }

export default notifee
