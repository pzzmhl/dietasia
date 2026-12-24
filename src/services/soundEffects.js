import { STORAGE_KEYS } from '../constants/storageKeys.js';

const listeners = new Set();

/**
 * Verifica se gli effetti sonori (miagolio del Gatto e trombetta del Topo) sono abilitati.
 * Attivi di default finché l'utente non li disattiva nelle Impostazioni.
 * @returns {boolean}
 */
export function isSfxEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEYS.SFX_ENABLED) !== 'false';
  } catch (e) {
    return true;
  }
}

/**
 * Salva e notifica la preferenza utente per gli effetti sonori.
 * @param {boolean} enabled
 */
export function setSfxEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEYS.SFX_ENABLED, enabled ? 'true' : 'false');
  } catch (e) {}
  const active = Boolean(enabled);
  listeners.forEach((cb) => {
    try {
      cb(active);
    } catch (e) {}
  });
}

/**
 * Iscrive un componente ai cambi di stato degli effetti sonori.
 * @param {(enabled: boolean) => void} cb
 * @returns {() => void}
 */
export function subscribeSfxState(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
