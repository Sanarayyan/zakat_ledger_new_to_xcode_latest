import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Adhan, nativeAdhanEnabled } from './adhanService';
import { appStorage, flushStorage } from './appStorage';
import { notificationWrites } from './notificationScheduler.mjs';
import { createDataDeletion } from './dataDeletion.mjs';

const journal = {
    getItem: async key => (await Preferences.get({ key })).value,
    setItem: async (key, value) => { await Preferences.set({ key, value }); },
    removeItem: async key => { await Preferences.remove({ key }); },
};

export const accountDataDeletion = createDataDeletion({
    journal,
    // No server: all data lives on this phone. Older unfinished deletions just move on to the local step.
    async deleteCloud() { return { deleted: true }; },
    async cleanupReminders() {
        await notificationWrites.stop();
        if (Capacitor.isNativePlatform()) {
            const pending = await LocalNotifications.getPending();
            if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map(({ id }) => ({ id })) });
            await LocalNotifications.removeAllDeliveredNotifications();
        }
        if (nativeAdhanEnabled) {
            await Adhan.configure({ sound: false, vibrate: false });
            await Adhan.schedule({ alarms: [], sound: false, vibrate: false });
            await Adhan.stop();
        }
    },
    async clearLocal() {
        // Remove the rating preference before clearing browser storage, which can also contain the journal.
        await Preferences.remove({ key: 'zakat_app_rating_data' });
        appStorage.clear();
        await flushStorage();
        await appStorage.clearLegacy?.();
    },
});
