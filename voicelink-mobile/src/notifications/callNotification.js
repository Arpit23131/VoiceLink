import notifee, {
  AndroidImportance,
  AndroidCategory,
  AndroidForegroundServiceType,
  AndroidVisibility,
} from '@notifee/react-native';

const CHANNEL_ID = 'call-channel';

export async function setupNotificationChannel() {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Calls',
    importance: AndroidImportance.DEFAULT, // lower than HIGH — avoids heads-up popup behavior
    sound: 'default',
    visibility: AndroidVisibility.PUBLIC,
  });
}

export async function showOngoingCallNotification(peerName) {
  await notifee.displayNotification({
    id: 'ongoing-call',
    title: 'VoiceLink',
    body: `Call in progress with ${peerName}`,
    android: {
      channelId: CHANNEL_ID,
      asForegroundService: true,
      foregroundServiceTypes: [AndroidForegroundServiceType.FOREGROUND_SERVICE_TYPE_MICROPHONE],
      ongoing: true,
      autoCancel: false,
      category: AndroidCategory.CALL,
      importance: AndroidImportance.DEFAULT,
      pressAction: { id: 'default' },
      timestamp: Date.now(),
      showTimestamp: true,
    },
  });
}

export async function hideOngoingCallNotification() {
  await notifee.stopForegroundService();
  await notifee.cancelNotification('ongoing-call');
}