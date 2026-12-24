import { STORAGE_KEYS } from '../constants/storageKeys.js';

export const SNOW_EVENT_START_MONTH = 12;
export const SNOW_EVENT_START_DAY = 24;
export const SNOW_EVENT_END_MONTH = 1;
export const SNOW_EVENT_END_DAY = 10;
export const SNOW_EVENT_END_LABEL = '10 Gennaio';

/**
 * Estrae (month 1..12, day 1..31) in calendario locale senza derive da fuso orario.
 * @param {string | Date | undefined} dateInput
 * @returns {{ month: number, day: number } | null}
 */
function extractLocalMonthDay(dateInput) {
  if (typeof dateInput === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput.trim());
    if (match) {
      const month = Number(match[2]);
      const day = Number(match[3]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return { month, day };
      }
      return null;
    }
  }

  const d = dateInput instanceof Date ? dateInput : new Date();
  if (Number.isNaN(d.getTime())) return null;
  return { month: d.getMonth() + 1, day: d.getDate() };
}

/**
 * Determina se l'evento stagionale Neve è attivo (dal 24 Dicembre al 10 Gennaio inclusi).
 * @param {string | Date} [dateInput]
 * @returns {boolean}
 */
export function isWinterSnowEventActive(dateInput) {
  const md = extractLocalMonthDay(dateInput);
  if (!md) return false;
  const { month, day } = md;
  return (
    (month === SNOW_EVENT_START_MONTH && day >= SNOW_EVENT_START_DAY) ||
    (month === SNOW_EVENT_END_MONTH && day <= SNOW_EVENT_END_DAY)
  );
}

/**
 * Legge la preferenza locale dell'utente per la modalità neve (attiva di default durante l'evento).
 * @returns {boolean}
 */
export function getSnowModePreference() {
  try {
    return localStorage.getItem(STORAGE_KEYS.SNOW_MODE_ENABLED) !== 'false';
  } catch (e) {
    return true;
  }
}

/**
 * Salva la preferenza locale dell'utente per la modalità neve.
 * @param {boolean} enabled
 */
export function setSnowModePreference(enabled) {
  try {
    localStorage.setItem(STORAGE_KEYS.SNOW_MODE_ENABLED, enabled ? 'true' : 'false');
  } catch (e) {}
}
