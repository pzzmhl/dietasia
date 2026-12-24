/**
 * Servizio Notifiche 2.0 (Coraline Diet Tracker)
 * - 100% locale e offline via @capacitor/local-notifications su Android
 * - Azioni rapide 1-tap direttamente dalla tendina ("Pietra Verde", "Chiave", "Apri Diario")
 * - Coda rolling a 7 giorni con testi vari e tapering anti-nagging (niente loop identico)
 * - Recupero gentile al mattino opzionale (suona solo se ieri è rimasto vuoto)
 * - Diagnostica Exact Alarms Android 12–15 + icona monocromatica ic_stat_coraline
 * - Zero notifiche di sistema ridondanti mentre l'app è in primo piano
 */

import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { STORAGE_KEYS } from '../constants/storageKeys.js';

export const NOTIFICATION_ID = 42; // Legacy ID (sempre cancellato in reschedule)
export const EVENING_NOTIFICATION_IDS = [101, 102, 103, 104, 105, 106, 107];
export const MORNING_NOTIFICATION_IDS = [201, 202, 203, 204, 205, 206, 207];
export const ALL_MANAGED_REMINDER_IDS = [
  NOTIFICATION_ID,
  ...EVENING_NOTIFICATION_IDS,
  ...MORNING_NOTIFICATION_IDS
];

export const QUICK_LOG_ACTION_TYPE_ID = 'CORALINE_DAILY_QUICK_LOG';
export const NOTIFICATION_CHANNEL_ID = 'coraline_reminders';
export const NOTIFICATION_ICON_NAME = 'ic_stat_coraline';
export const NOTIFICATION_ICON_COLOR = '#8be574';

let channelInitialized = false;
let actionTypesRegistered = false;

/**
 * Pool serale Giorni 1–2 (14 micro-messaggi brevi, caldi e in-character).
 */
export const DAILY_WARM_MESSAGES = [
  {
    title: '✦ Il Gatto Nero dal muretto ✦',
    body: "Un secondo e poi si dorme: com'è andata oggi, Asia? Segna dalla tendina."
  },
  {
    title: '✦ Uno sguardo alla Pietra Verde ✦',
    body: 'La giornata si chiude: tocca Pietra Verde o Chiave qui sotto, in 1 tap.'
  },
  {
    title: '✦ La brigata di Bobinsky chiede notizie ✦',
    body: 'Hop-hop! Come è andata la rotta di oggi nel mondo reale?'
  },
  {
    title: '✦ Una nota veloce prima di domani ✦',
    body: 'Basta un tocco qui sotto per custodire la giornata nel diario, Asia.'
  },
  {
    title: '✦ Il Pink Palace si spegne ✦',
    body: 'Giornata tranquilla? Puoi chiuderla direttamente da questa notifica.'
  },
  {
    title: '✦ Wybie è passato col diario ✦',
    body: "Com'è andata oggi? Anche un segno veloce vale oro."
  },
  {
    title: '✦ La luna fa capolino ✦',
    body: 'Prima di chiudere gli occhi, lascia un piccolo segno per oggi, Asia.'
  },
  {
    title: '✦ Silenzio nel giardino notturno ✦',
    body: 'Tutto pronto per chiudere oggi in pace: scegli il tuo simbolo qui sotto.'
  },
  {
    title: '✦ Il Gatto socchiude gli occhi ✦',
    body: 'Zero giudizi e zero fretta: com’è scorsa la giornata?'
  },
  {
    title: '✦ Chiave o Pietra stasera? ✦',
    body: 'Segna la giornata di oggi senza nemmeno aprire l’app, se hai fretta.'
  },
  {
    title: '✦ Piccola bussola serale ✦',
    body: 'Un tocco gentile per tenere traccia di come ti sei sentita oggi.'
  },
  {
    title: '✦ Le stelle sul pozzo ✦',
    body: "Oggi com'è andata? Il diario resta il tuo angolo sereno, Asia."
  },
  {
    title: '✦ Un passo nel mondo reale ✦',
    body: 'Annotare oggi richiede un secondo esatto. Ci pensi tu?'
  },
  {
    title: '✦ Ultimo giro dei topi saltatori ✦',
    body: 'Chiudiamo il sipario su oggi: scegli un tasto qui sotto quando sei pronta.'
  }
];

/**
 * Pool Giorni 3–4 senza apertura: tono ultra-morbido, zero sensi di colpa.
 */
export const SOFT_REENTRY_MESSAGES = [
  {
    title: '✦ Nessun arretrato da recuperare ✦',
    body: 'Quando ti va, si riparte semplicemente da oggi. Nessuna corsa.'
  },
  {
    title: '✦ Il diario non tiene il conto degli errori ✦',
    body: 'Se questi giorni sono stati pieni, è normale. Passa pure quando vuoi.'
  },
  {
    title: '✦ La porta resta socchiusa ✦',
    body: 'Nessuna pressione, Asia: basta un singolo tocco quando hai un minuto calmo.'
  },
  {
    title: '✦ Un respiro e via ✦',
    body: 'Non serve compilare tutto il passato. Oggi è già una pagina nuova.'
  },
  {
    title: '✦ Il Gatto aspetta in silenzio ✦',
    body: 'Gli strumenti lavorano per te, non il contrario. Torna quando ti fa comodo.'
  },
  {
    title: '✦ Sempre al tuo passo ✦',
    body: 'Anche due o tre giorni di pausa fanno parte del ritmo vero, Asia.'
  },
  {
    title: '✦ Zero compiti da consegnare ✦',
    body: 'Quando ritrovi calma, un solo tap su oggi rimette in moto la bussola.'
  },
  {
    title: '✦ Quieta la notte al Pink Palace ✦',
    body: 'Se oggi ti va di lasciare un segno veloce, i tasti sono qui sotto.'
  }
];

/**
 * Pool Giorno 6 (diradato dopo il giorno di pausa automatico).
 */
export const SPARSE_GENTLE_MESSAGES = [
  {
    title: '✦ Solo un saluto leggero ✦',
    body: 'Il tuo diario è sempre qui al sicuro, pronto per quando vuoi ripartire.'
  },
  {
    title: '✦ Un piccolo cenno dal Gatto ✦',
    body: 'Quando torna la voglia di tenere il ritmo, apri pure: niente da giustificare.'
  },
  {
    title: '✦ La bussola non si perde mai ✦',
    body: 'Nessuna urgenza: puoi riprendere anche con un solo giorno alla volta.'
  },
  {
    title: '✦ Tutto custodito nel mondo reale ✦',
    body: 'I tuoi progressi restano qui. Torna quando ti senti serena.'
  },
  {
    title: '✦ Una finestra accesa ✦',
    body: 'Passa solo se ti fa piacere oggi. Un tocco e sei già di nuovo in sella.'
  },
  {
    title: '✦ Buona calma, Asia ✦',
    body: 'Non c’è niente di arretrato da sistemare: ogni rientro è un buon inizio.'
  }
];

/**
 * Pool Recupero Gentile al Mattino (suona solo se ieri è rimasto vuoto).
 */
export const MORNING_RECOVERY_MESSAGES = [
  {
    title: '✦ Buongiorno Asia: un pensiero su ieri ✦',
    body: "Ieri sera è scappata via? Com'è andata ieri? Segnala in 1 tap qui sotto."
  },
  {
    title: '✦ Caffè e bussola veloce ✦',
    body: 'Ieri è rimasto vuoto: se te lo ricordi, Pietra Verde o Chiave in un secondo.'
  },
  {
    title: '✦ Il Gatto saluta la mattina ✦',
    body: 'Con la calma del mattino è più facile: come chiudiamo la giornata di ieri?'
  },
  {
    title: '✦ Piccola nota di ieri ✦',
    body: 'Un tocco veloce per non lasciare in sospeso ieri, poi testa leggera oggi!'
  },
  {
    title: '✦ Senza fretta, buon risveglio ✦',
    body: "Ieri com'è andata? Puoi segnarlo direttamente dalla tendina."
  },
  {
    title: '✦ Wybie è già in bici ✦',
    body: 'Piccolo promemoria gentile per chiudere ieri, poi si guarda solo avanti.'
  },
  {
    title: '✦ Luce chiara del mattino ✦',
    body: 'Ieri è rimasto libero: vuoi annotarlo in un tap prima di iniziare?'
  },
  {
    title: '✦ Rotta fresca di giornata ✦',
    body: 'Chiudiamo ieri in leggerezza così oggi parti da una pagina pulita.'
  }
];

// Alias per retrocompatibilità
export const IN_CHARACTER_NOTIFICATION_MESSAGES = DAILY_WARM_MESSAGES;

/**
 * Estrae un messaggio casuale dal pool serale caldo.
 */
export function getRandomInCharacterMessage() {
  const index = Math.floor(Math.random() * DAILY_WARM_MESSAGES.length);
  return DAILY_WARM_MESSAGES[index];
}

function formatLocalYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pickUniqueMessage(pool, usedTitles, startIndex) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return { title: '✦ Coraline Tracker ✦', body: 'Passa dal diario quando ti va, Asia.' };
  }
  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[(startIndex + i) % pool.length];
    if (!usedTitles.has(candidate.title)) {
      usedTitles.add(candidate.title);
      return candidate;
    }
  }
  return pool[startIndex % pool.length];
}

function isDateLoggedInMap(allLogs, dateStr) {
  if (!allLogs || typeof allLogs !== 'object' || !dateStr) return false;
  const entry = allLogs[dateStr];
  return Boolean(entry && typeof entry === 'object' && entry.dietState && entry.dietState !== 'neutral');
}

/**
 * Parsa in modo sicuro una stringa oraria 'HH:MM' senza trattare 0 come falsy (bug 20:00 -> 20:30).
 * @param {string} timeStr
 * @param {number} [fallbackHour=20]
 * @param {number} [fallbackMinute=30]
 * @returns {{ hour: number, minute: number }}
 */
export function parseReminderTime(timeStr, fallbackHour = 20, fallbackMinute = 30) {
  const [hoursStr = '', minutesStr = ''] = String(timeStr || `${fallbackHour}:${fallbackMinute}`).split(':');
  const parsedHour = Number.parseInt(hoursStr, 10);
  const parsedMinute = Number.parseInt(minutesStr, 10);
  const hour = Number.isFinite(parsedHour) && parsedHour >= 0 && parsedHour <= 23 ? parsedHour : fallbackHour;
  const minute = Number.isFinite(parsedMinute) && parsedMinute >= 0 && parsedMinute <= 59 ? parsedMinute : fallbackMinute;
  return { hour, minute };
}

/**
 * Genera in modo puro e deterministico il piano rolling di 7 giorni di notifiche locali:
 * - Nessun `repeats: true, every: 'day'`: ogni giorno riceve un testo distinto.
 * - Tapering anti-nagging serale: attivi offset 0, 1 (caldo), 2, 3 (morbido), salto 4, attivo 5 (diradato), salto 6.
 * - Recupero gentile mattutino (offset 0..3): scatta solo se il giorno precedente non risulta registrato.
 */
export function buildRollingNotificationPlan({
  now = new Date(),
  reminderEnabled = true,
  reminderTime = '20:30',
  morningRecoveryEnabled = true,
  morningRecoveryTime = '09:15',
  allLogs = {},
  isTodayLogged = false,
  seed = null
} = {}) {
  const plan = [];
  const safeNow = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const baseSeed = Number.isFinite(seed)
    ? Math.abs(Math.floor(seed))
    : Math.floor(Date.UTC(safeNow.getFullYear(), safeNow.getMonth(), safeNow.getDate()) / 86400000);

  const usedTitles = new Set();
  const todayMidnight = new Date(safeNow.getFullYear(), safeNow.getMonth(), safeNow.getDate(), 0, 0, 0, 0);
  const todayStr = formatLocalYMD(todayMidnight);

  // 1. Coda serale rolling (offset 0..6 con pausa automatica ai giorni 4 e 6)
  if (reminderEnabled) {
    const { hour: eHour, minute: eMinute } = parseReminderTime(reminderTime, 20, 30);

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      // Tapering anti-nagging: giorni di respiro al giorno 5 (offset 4) e giorno 7 (offset 6)
      if (dayOffset === 4 || dayOffset === 6) continue;

      const targetDay = new Date(todayMidnight);
      targetDay.setDate(todayMidnight.getDate() + dayOffset);
      const targetDateStr = formatLocalYMD(targetDay);

      if (dayOffset === 0 && isTodayLogged) continue;
      if (isDateLoggedInMap(allLogs, targetDateStr)) continue;

      const fireAt = new Date(targetDay.getFullYear(), targetDay.getMonth(), targetDay.getDate(), eHour, eMinute, 0, 0);
      if (fireAt <= safeNow) continue;

      let pool = DAILY_WARM_MESSAGES;
      if (dayOffset === 2 || dayOffset === 3) pool = SOFT_REENTRY_MESSAGES;
      else if (dayOffset === 5) pool = SPARSE_GENTLE_MESSAGES;

      const msg = pickUniqueMessage(pool, usedTitles, baseSeed + dayOffset);
      plan.push({
        id: EVENING_NOTIFICATION_IDS[dayOffset],
        title: msg.title,
        body: msg.body,
        largeBody: msg.body,
        summaryText: 'Il Diario di Asia',
        channelId: NOTIFICATION_CHANNEL_ID,
        smallIcon: NOTIFICATION_ICON_NAME,
        iconColor: NOTIFICATION_ICON_COLOR,
        autoCancel: true,
        actionTypeId: QUICK_LOG_ACTION_TYPE_ID,
        schedule: {
          at: fireAt,
          allowWhileIdle: true
        },
        extra: {
          targetDate: targetDateStr,
          kind: 'evening_reminder',
          dayOffset
        }
      });
    }
  }

  // 2. Recupero gentile al mattino (offset 0..3, riferito sempre al giorno precedente)
  if (morningRecoveryEnabled) {
    const { hour: mHour, minute: mMinute } = parseReminderTime(morningRecoveryTime, 9, 15);

    for (let dayOffset = 0; dayOffset <= 3; dayOffset++) {
      const morningDay = new Date(todayMidnight);
      morningDay.setDate(todayMidnight.getDate() + dayOffset);

      const reviewedDay = new Date(morningDay);
      reviewedDay.setDate(morningDay.getDate() - 1);
      const reviewedDateStr = formatLocalYMD(reviewedDay);

      if (reviewedDateStr === todayStr && isTodayLogged) continue;
      if (isDateLoggedInMap(allLogs, reviewedDateStr)) continue;

      const fireAt = new Date(morningDay.getFullYear(), morningDay.getMonth(), morningDay.getDate(), mHour, mMinute, 0, 0);
      if (fireAt <= safeNow) continue;

      const msg = pickUniqueMessage(MORNING_RECOVERY_MESSAGES, usedTitles, baseSeed + 17 + dayOffset);
      plan.push({
        id: MORNING_NOTIFICATION_IDS[dayOffset],
        title: msg.title,
        body: msg.body,
        largeBody: msg.body,
        summaryText: 'Recupero dolce · Ieri',
        channelId: NOTIFICATION_CHANNEL_ID,
        smallIcon: NOTIFICATION_ICON_NAME,
        iconColor: NOTIFICATION_ICON_COLOR,
        autoCancel: true,
        actionTypeId: QUICK_LOG_ACTION_TYPE_ID,
        schedule: {
          at: fireAt,
          allowWhileIdle: true
        },
        extra: {
          targetDate: reviewedDateStr,
          kind: 'morning_recovery',
          dayOffset
        }
      });
    }
  }

  plan.sort((a, b) => a.schedule.at.getTime() - b.schedule.at.getTime());
  return plan;
}

/**
 * Richiede i permessi per le notifiche in modo gentile e non bloccante.
 * Gestisce Android 13+ (POST_NOTIFICATIONS) e ambiente Web.
 */
export async function requestNotificationPermission() {
  try {
    if (Capacitor.isNativePlatform()) {
      const status = await LocalNotifications.checkPermissions();
      if (status && status.display === 'granted') {
        return true;
      }
      const capPerm = await LocalNotifications.requestPermissions();
      return capPerm && capPerm.display === 'granted';
    }
  } catch (e) {
    // Continua con fallback Web
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission !== 'denied') {
        const webPerm = await Notification.requestPermission();
        return webPerm === 'granted';
      }
    } catch (e) {}
  }

  return false;
}

/**
 * Registra il canale notifiche Android e i pulsanti rapidi 1-tap della tendina.
 */
export async function initNotificationChannels() {
  try {
    if (Capacitor.isNativePlatform()) {
      if (!channelInitialized) {
        await LocalNotifications.createChannel({
          id: NOTIFICATION_CHANNEL_ID,
          name: 'Promemoria Diario Coraline',
          description: 'Promemoria gentili e azioni rapide del diario di Asia',
          importance: 5,
          visibility: 1,
          vibration: true
        });
        channelInitialized = true;
      }

      if (!actionTypesRegistered) {
        await LocalNotifications.registerActionTypes({
          types: [
            {
              id: QUICK_LOG_ACTION_TYPE_ID,
              actions: [
                { id: 'log_success', title: '🟢 Pietra Verde', foreground: true },
                { id: 'log_key', title: '🗝️ Chiave', foreground: true },
                { id: 'open_diary', title: '✏️ Apri Diario', foreground: true }
              ]
            }
          ]
        });
        actionTypesRegistered = true;
      }
    } else {
      channelInitialized = true;
      actionTypesRegistered = true;
    }
  } catch (e) {
    // Non-Android o configurazione già registrata
  }
}

/**
 * Cancella tutte le notifiche gestite (legacy ID 42 + coda rolling serale/mattutina).
 */
export async function cancelDailyReminder() {
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.cancel({
        notifications: ALL_MANAGED_REMINDER_IDS.map((id) => ({ id }))
      });
    }
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Diagnostica permessi notifiche e stato Exact Alarm (Android 12–15).
 */
export async function getNotificationHealthStatus() {
  try {
    if (Capacitor.isNativePlatform()) {
      const perm = await LocalNotifications.checkPermissions();
      const displayStatus = perm?.display || 'prompt';
      let exactAlarmStatus = 'granted';
      try {
        const exact = await LocalNotifications.checkExactNotificationSetting();
        if (exact && exact.exact_alarm) {
          exactAlarmStatus = exact.exact_alarm;
        }
      } catch (e) {
        exactAlarmStatus = 'granted';
      }
      return {
        isNative: true,
        displayStatus,
        displayGranted: displayStatus === 'granted',
        exactAlarmStatus,
        exactAlarmGranted: exactAlarmStatus === 'granted'
      };
    }
  } catch (e) {}

  const webStatus = (typeof window !== 'undefined' && 'Notification' in window)
    ? Notification.permission
    : 'unsupported';

  return {
    isNative: false,
    displayStatus: webStatus,
    displayGranted: webStatus === 'granted',
    exactAlarmStatus: 'granted',
    exactAlarmGranted: true
  };
}

/**
 * Apre le impostazioni di sistema Android per abilitare gli allarmi esatti.
 */
export async function openExactAlarmSettings() {
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.changeExactNotificationSetting();
    }
  } catch (e) {}
  return getNotificationHealthStatus();
}

/**
 * Pianifica la coda rolling a 7 giorni (serale + recupero gentile mattutino opzionale).
 * @param {string} [timeStr]
 * @param {boolean} [isTodayLogged=false]
 * @param {{ allLogs?: Record<string, any>, reminderEnabled?: boolean, morningRecoveryEnabled?: boolean, morningRecoveryTime?: string }} [options={}]
 */
export async function scheduleDailyReminder(timeStr, isTodayLogged = false, options = {}) {
  let reminderEnabled = options.reminderEnabled;
  let effectiveTime = timeStr;
  let morningRecoveryEnabled = options.morningRecoveryEnabled;
  let morningRecoveryTime = options.morningRecoveryTime;
  const allLogs = options.allLogs || {};

  try {
    if (reminderEnabled === undefined) {
      reminderEnabled = localStorage.getItem(STORAGE_KEYS.REMINDER_ENABLED) !== 'false';
    }
    if (!effectiveTime) {
      effectiveTime = localStorage.getItem(STORAGE_KEYS.REMINDER_TIME) || '20:30';
    }
    if (morningRecoveryEnabled === undefined) {
      morningRecoveryEnabled = localStorage.getItem(STORAGE_KEYS.MORNING_RECOVERY_ENABLED) !== 'false';
    }
    if (!morningRecoveryTime) {
      morningRecoveryTime = localStorage.getItem(STORAGE_KEYS.MORNING_RECOVERY_TIME) || '09:15';
    }
  } catch (e) {
    if (reminderEnabled === undefined) reminderEnabled = true;
    if (!effectiveTime) effectiveTime = '20:30';
    if (morningRecoveryEnabled === undefined) morningRecoveryEnabled = true;
    if (!morningRecoveryTime) morningRecoveryTime = '09:15';
  }

  if (!reminderEnabled && !morningRecoveryEnabled) {
    await cancelDailyReminder();
    return false;
  }

  try {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) return false;

    await initNotificationChannels();
    await cancelDailyReminder();

    const notifications = buildRollingNotificationPlan({
      now: new Date(),
      reminderEnabled,
      reminderTime: effectiveTime,
      morningRecoveryEnabled,
      morningRecoveryTime,
      allLogs,
      isTodayLogged
    });

    if (Capacitor.isNativePlatform() && notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }

    return true;
  } catch (err) {
    console.warn('[Notifiche] Pianificazione rolling non riuscita o ambiente web:', err);
    return false;
  }
}

/**
 * Sottoscrive le azioni 1-tap eseguite dalla tendina Android sulle notifiche.
 * @param {(payload: { actionId: string, targetDate: string | null, kind: string, notificationId?: number }) => void} onAction
 * @returns {() => void}
 */
export function subscribeNotificationActions(onAction) {
  if (!Capacitor.isNativePlatform() || typeof onAction !== 'function') {
    return () => {};
  }

  let disposed = false;
  let handle = null;

  LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
    if (disposed || !event) return;
    const extra = event.notification?.extra || {};
    onAction({
      actionId: event.actionId || 'tap',
      targetDate: typeof extra.targetDate === 'string' ? extra.targetDate : null,
      kind: typeof extra.kind === 'string' ? extra.kind : 'unknown',
      notificationId: event.notification?.id
    });
  }).then((h) => {
    if (disposed) {
      if (h && h.remove) h.remove();
    } else {
      handle = h;
    }
  }).catch(() => {});

  return () => {
    disposed = true;
    if (handle && handle.remove) {
      handle.remove();
    }
  };
}

/**
 * Notifica speciale di trama: Wybie celebra il traguardo di streak (solo se app in background).
 */
export async function sendWybieStreakNotification(streak) {
  if (typeof document !== 'undefined' && !document.hidden) return false;
  try {
    await requestNotificationPermission();
    await initNotificationChannels();

    const title = '✦ Wybie è fiero di te, Asia! ✦';
    const body = `Ehi Asia, ${streak} giorni di fila senza sgarrare! Persino la nonna sarebbe impressionata!`;

    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.schedule({
        notifications: [
          {
            title,
            body,
            id: 1000 + Number(streak),
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: NOTIFICATION_ICON_NAME,
            iconColor: NOTIFICATION_ICON_COLOR,
            autoCancel: true,
            schedule: { at: new Date(Date.now() + 250) }
          }
        ]
      });
      return true;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.png' });
      return true;
    }
  } catch (err) {
    return false;
  }
  return false;
}

/**
 * Notifica speciale di trama: esaurimento chiavi jolly (solo se app in background).
 */
export async function sendOtherMotherKeysDepletedNotification(keysPerMonth = 4) {
  if (typeof document !== 'undefined' && !document.hidden) return false;
  try {
    await requestNotificationPermission();
    await initNotificationChannels();

    const safeKeys = Math.max(1, Math.round(Number(keysPerMonth) || 4));
    const title = '✦ La bussola è nelle tue mani! ✦';
    const body = safeKeys === 1
      ? 'La tua chiave del mese ha fatto il suo lavoro, Asia. Nel mondo reale ogni giorno si rinnova con la tua bussola quotidiana.'
      : `Le tue ${safeKeys} chiavi hanno fatto il loro lavoro questo mese, Asia. Nel mondo reale ogni giorno si rinnova con la tua bussola quotidiana.`;

    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.schedule({
        notifications: [
          {
            title,
            body,
            id: 2001,
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: NOTIFICATION_ICON_NAME,
            iconColor: NOTIFICATION_ICON_COLOR,
            autoCancel: true,
            schedule: { at: new Date(Date.now() + 250) }
          }
        ]
      });
      return true;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.png' });
      return true;
    }
  } catch (err) {
    return false;
  }
  return false;
}

/**
 * Notifica di Prova (Test immediato dalle Impostazioni con azioni rapide 1-tap).
 */
export async function sendTestReminderNotification() {
  const granted = await requestNotificationPermission();
  if (!granted) return false;

  await initNotificationChannels();

  const title = '✦ Prova Notifiche 2.0 ✦';
  const body = 'Perfetto! Qui sotto trovi i tasti rapidi per segnare la giornata in 1 tap, Asia.';
  const todayStr = formatLocalYMD(new Date());

  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.schedule({
        notifications: [
          {
            title,
            body,
            largeBody: body,
            summaryText: 'Test Notifiche 2.0',
            id: 9999,
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: NOTIFICATION_ICON_NAME,
            iconColor: NOTIFICATION_ICON_COLOR,
            autoCancel: true,
            actionTypeId: QUICK_LOG_ACTION_TYPE_ID,
            extra: {
              targetDate: todayStr,
              kind: 'test_reminder'
            },
            schedule: { at: new Date(Date.now() + 600) }
          }
        ]
      });
      return true;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.png' });
      return true;
    }
  } catch (err) {
    return false;
  }
  return false;
}
