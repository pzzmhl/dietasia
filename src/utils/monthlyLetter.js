import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { getTodayDateString } from './storage.js';

export const MONTHS_IT = [
  'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
  'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
];

/**
 * Restituisce { year, month } (0-indexed) del mese precedente.
 * @param {number} year
 * @param {number} month 0-indexed
 */
export function getPreviousMonth(year, month) {
  if (month === 0) return { year: year - 1, month: 11 };
  return { year, month: month - 1 };
}

function summarizeMonthRaw(allLogs, workoutLogs, year, month, maxDateStr) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let successCount = 0;
  let cheatCount = 0;
  let keysUsed = 0;
  let workoutCount = 0;
  let currentStreak = 0;
  let bestMonthStreak = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dStr = `${prefix}-${String(day).padStart(2, '0')}`;
    if (maxDateStr && dStr > maxDateStr) break;

    const entry = allLogs && allLogs[dStr];
    const dietState = entry && typeof entry === 'object' ? entry.dietState : null;

    if (dietState === 'success') {
      successCount++;
      currentStreak++;
      if (currentStreak > bestMonthStreak) bestMonthStreak = currentStreak;
    } else if (dietState === 'cheat_key') {
      keysUsed++;
      if (currentStreak > bestMonthStreak) bestMonthStreak = currentStreak;
    } else if (dietState === 'cheat') {
      cheatCount++;
      currentStreak = 0;
    } else {
      currentStreak = 0;
    }

    if (workoutLogs && workoutLogs[dStr] === 'yes') {
      workoutCount++;
    }
  }

  const loggedDays = successCount + cheatCount + keysUsed;
  const adherenceRate = loggedDays > 0
    ? Math.round(((successCount + keysUsed) / loggedDays) * 100)
    : null;

  return {
    prefix,
    daysInMonth,
    successCount,
    cheatCount,
    keysUsed,
    loggedDays,
    adherenceRate,
    workoutCount,
    bestMonthStreak
  };
}

function composeCatLetter({ monthName, isCurrentMonth, stats, adherenceDelta, workoutDelta }) {
  const { loggedDays, adherenceRate, successCount, keysUsed, cheatCount, workoutCount, bestMonthStreak } = stats;

  if (loggedDays === 0 && workoutCount === 0) {
    return {
      headline: isCurrentMonth ? `Una pagina bianca di ${monthName}` : `Nessuna impronta in ${monthName}`,
      body: isCurrentMonth
        ? `Le pagine di ${monthName} aspettano ancora il tuo primo segno, Asia. Non serve la perfezione: basta una sola scelta serena oggi per accendere la pietra verde.`
        : `In ${monthName} non hai lasciato appunti nel diario. Nessun dramma: i gatti guardano sempre verso il sentiero che comincia adesso.`,
      wybiePS: `Quando vuoi ripartire, la mia bici e il diario sono già pronti vicino al vecchio pozzo!`
    };
  }

  let headline = `Il bilancio lucido di ${monthName}`;
  let body = '';

  if (adherenceRate !== null && adherenceRate >= 85) {
    headline = `${monthName}: una rotta limpida come la giada`;
    body = `${successCount} giornate seguite con costanza${keysUsed > 0 ? `, ${keysUsed} chiavi usate con intelligenza` : ''} e una miglior serie di ${bestMonthStreak} giorni: questo non è un trucco dell'Altra Madre, ma pura lucidità nel mondo reale.${adherenceDelta !== null && adherenceDelta > 0 ? ` Sei salita di +${adherenceDelta}% rispetto al mese precedente.` : ''}`;
  } else if (adherenceRate !== null && adherenceRate >= 65) {
    headline = `${monthName}: passo saldo e buon senso`;
    body = `Hai chiuso ${adherenceRate}% delle giornate compilate mantenendo il ritmo tra ${successCount} pietre verdi${keysUsed > 0 ? ` e ${keysUsed} chiavi di libertà` : ''}. I gatti apprezzano chi sceglie l'equilibrio vero invece della rigidità finta.${cheatCount > 0 ? ` I ${cheatCount} imprevisti non hanno cancellato la direzione.` : ''}`;
  } else if (adherenceRate !== null) {
    headline = `${monthName}: un mese da attraversare con calma`;
    body = `Ogni sentiero vero ha curve fangose e serate più pesanti. Anche con ${cheatCount} bottoni neri hai comunque raccolto ${successCount} pietre verdi${bestMonthStreak > 0 ? ` (e una serie di ${bestMonthStreak} giorni)` : ''}. Non azzerare la tua fiducia: domani è una pagina nuova.`;
  } else {
    headline = `${monthName}: in movimento con la brigata`;
    body = `Hai segnato ${workoutCount} sessioni di allenamento anche senza compilare la dieta: mantenere vivo il corpo è già un grande gesto di cura nel mondo reale.`;
  }

  if (workoutCount >= 8) {
    body += ` Sul fronte movimento, ${workoutCount} allenamenti sono da applauso del circo.`;
  } else if (workoutCount > 0 && adherenceRate !== null) {
    body += ` E hai aggiunto ${workoutCount} ${workoutCount === 1 ? 'allenamento' : 'allenamenti'} con Bobinsky${workoutDelta !== null && workoutDelta > 0 ? ` (+${workoutDelta} rispetto al mese prima)` : ''}.`;
  }

  const wybiePS = workoutCount >= 6
    ? `P.S. di Wybie: ${workoutCount} allenamenti in un mese?! Persino i topi acrobati hanno chiesto il tuo autografo!`
    : bestMonthStreak >= 7
      ? `P.S. di Wybie: una serie da ${bestMonthStreak} giorni di fila è roba seria. La nonna fischierebbe dal portico per festeggiare!`
      : `P.S. di Wybie: un passo alla volta col manubrio saldo. Sono sempre a fare il tifo per te, Asia!`;

  return { headline, body, wybiePS };
}

/**
 * Costruisce tutti i dati per la modale "La Lettera del Gatto".
 */
export function buildMonthlyLetterData({
  year,
  month,
  allLogs = {},
  workoutLogs = {},
  keysPerMonth = 4,
  todayStr = getTodayDateString()
}) {
  const safeToday = (todayStr && /^\d{4}-\d{2}-\d{2}$/.test(todayStr)) ? todayStr : getTodayDateString();
  const [nowY, nowMOne] = safeToday.split('-').map(Number);
  const isCurrentMonth = year === nowY && month === (nowMOne - 1);
  const effectiveCutoff = isCurrentMonth ? safeToday : null;

  const stats = summarizeMonthRaw(allLogs, workoutLogs, year, month, effectiveCutoff);
  const prev = getPreviousMonth(year, month);
  const prevStats = summarizeMonthRaw(allLogs, workoutLogs, prev.year, prev.month, null);

  const adherenceDelta = (stats.adherenceRate !== null && prevStats.adherenceRate !== null)
    ? stats.adherenceRate - prevStats.adherenceRate
    : null;
  const workoutDelta = (prevStats.loggedDays > 0 || prevStats.workoutCount > 0)
    ? stats.workoutCount - prevStats.workoutCount
    : null;

  const monthName = MONTHS_IT[month] || '';
  const catLetter = composeCatLetter({
    monthName,
    isCurrentMonth,
    stats,
    adherenceDelta,
    workoutDelta
  });

  return {
    monthKey: stats.prefix,
    monthName,
    year,
    month,
    isCurrentMonth,
    daysInMonth: stats.daysInMonth,
    successCount: stats.successCount,
    cheatCount: stats.cheatCount,
    keysUsed: stats.keysUsed,
    keysPerMonth: Math.max(1, Number(keysPerMonth) || 4),
    loggedDays: stats.loggedDays,
    adherenceRate: stats.adherenceRate,
    workoutCount: stats.workoutCount,
    bestMonthStreak: stats.bestMonthStreak,
    prevAdherenceRate: prevStats.adherenceRate,
    adherenceDelta,
    prevWorkoutCount: prevStats.workoutCount,
    workoutDelta,
    catLetter
  };
}

/**
 * Controlla se esiste una "Lettera del Gatto" di fine mese da mostrare automaticamente
 * per il mese precedente (se ha almeno 1 registrazione e non è ancora stata vista).
 */
export function getPendingAutoMonthlyLetter(allLogs = {}, workoutLogs = {}, todayStr = getTodayDateString()) {
  const safeToday = (todayStr && /^\d{4}-\d{2}-\d{2}$/.test(todayStr)) ? todayStr : getTodayDateString();
  const [nowY, nowMOne] = safeToday.split('-').map(Number);
  const prev = getPreviousMonth(nowY, nowMOne - 1);
  const prevKey = `${prev.year}-${String(prev.month + 1).padStart(2, '0')}`;

  try {
    if (localStorage.getItem(STORAGE_KEYS.LAST_MONTHLY_LETTER_SEEN) === prevKey) {
      return null;
    }
  } catch (e) {
    return null;
  }

  const prevStats = summarizeMonthRaw(allLogs, workoutLogs, prev.year, prev.month, null);
  if (prevStats.loggedDays === 0 && prevStats.workoutCount === 0) {
    return null;
  }

  return { year: prev.year, month: prev.month, monthKey: prevKey };
}

/**
 * Marca la lettera del mese specificato come già letta.
 * @param {string} monthKey 'YYYY-MM'
 */
export function markMonthlyLetterSeen(monthKey) {
  if (!monthKey || typeof monthKey !== 'string') return;
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_MONTHLY_LETTER_SEEN, monthKey);
  } catch (e) {}
}
