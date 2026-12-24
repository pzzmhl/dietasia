import React, { useMemo, useState, useEffect } from 'react';
import catSuccessImg from '../assets/cat-success.webp';
import vortexBg from '../assets/coraline-vortex-bg.webp';
import { buildMonthlyLetterData, getPreviousMonth } from '../utils/monthlyLetter';
import { triggerHapticFeedback } from '../utils/haptics';
import SnowCap from './SnowCap';

/**
 * "La Lettera del Gatto" — Riepilogo narrativo e metrico di fine mese.
 * Sfogliabile per ogni mese passato e per il mese corrente.
 */
export default function MonthlyLetterModal({
  isOpen,
  year,
  month,
  allLogs = {},
  workoutLogs = {},
  keysPerMonth = 4,
  todayStr,
  isSnowActive = false,
  onChangeMonth,
  onClose
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    return undefined;
  }, [isOpen]);

  const safeToday = todayStr || '';
  const data = useMemo(() => {
    if (!isOpen || typeof year !== 'number' || typeof month !== 'number') return null;
    return buildMonthlyLetterData({
      year,
      month,
      allLogs,
      workoutLogs,
      keysPerMonth,
      todayStr: safeToday
    });
  }, [isOpen, year, month, allLogs, workoutLogs, keysPerMonth, safeToday]);

  if (!isOpen || !data) return null;

  const isNextDisabled = data.isCurrentMonth;

  const handlePrev = () => {
    if (!onChangeMonth) return;
    triggerHapticFeedback('swipe');
    const prev = getPreviousMonth(year, month);
    onChangeMonth(prev.year, prev.month);
  };

  const handleNext = () => {
    if (!onChangeMonth || isNextDisabled) return;
    triggerHapticFeedback('swipe');
    if (month === 11) {
      onChangeMonth(year + 1, 0);
    } else {
      onChangeMonth(year, month + 1);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="La Lettera del Gatto"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        backgroundColor: 'rgba(2, 8, 15, 0.9)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        boxSizing: 'border-box',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s ease-out'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '410px',
          maxHeight: '90vh',
          background: 'linear-gradient(180deg, rgba(11, 31, 52, 0.98) 0%, rgba(5, 16, 28, 0.99) 100%)',
          borderRadius: '24px',
          border: '1.5px solid rgba(216, 198, 21, 0.5)',
          boxShadow: '0 22px 54px rgba(0, 0, 0, 0.92), 0 0 26px rgba(13, 44, 73, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          transform: visible ? 'scale(1) translate3d(0, 0, 0)' : 'scale(0.96) translate3d(0, 12px, 0)',
          transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div
          className="vortex-bg-layer"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `radial-gradient(circle at center, rgba(7, 21, 36, 0.35) 0%, rgba(4, 13, 24, 0.94) 85%), url(${vortexBg})`,
            backgroundPosition: 'center center',
            backgroundSize: 'cover',
            opacity: 0.16,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
        <SnowCap active={isSnowActive} variant="modal" />

        {/* HEADER */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          padding: '16px 18px 12px 18px',
          borderBottom: '1px solid rgba(216, 198, 21, 0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontFamily: 'var(--font-coraline)',
              fontSize: '16px',
              color: 'var(--coraline-yellow)',
              letterSpacing: '0.6px',
              lineHeight: 1.2
            }}>
              ✦ La Lettera del Gatto ✦
            </div>
            <div style={{
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              color: 'var(--coraline-parchment)',
              opacity: 0.78,
              marginTop: '2px'
            }}>
              {data.isCurrentMonth ? 'Riepilogo mese in corso' : 'Chiusura del mese nel mondo reale'}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Lettera del Gatto"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: 'rgba(5, 17, 30, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'var(--coraline-parchment)',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            ✕
          </button>
        </div>

        {/* NAVIGAZIONE MESE */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 18px 4px 18px'
        }}>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Mese precedente"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: 'rgba(8, 26, 44, 0.88)',
              border: '1px solid rgba(216, 198, 21, 0.35)',
              color: 'var(--coraline-parchment)',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            ◀
          </button>

          <div style={{
            fontFamily: 'var(--font-gothic)',
            fontSize: '14px',
            fontWeight: 800,
            color: '#f8fafc',
            letterSpacing: '0.6px'
          }}>
            {data.monthName} {data.year}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={isNextDisabled}
            aria-label="Mese successivo"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              backgroundColor: 'rgba(8, 26, 44, 0.88)',
              border: '1px solid rgba(216, 198, 21, 0.35)',
              color: 'var(--coraline-parchment)',
              fontSize: '12px',
              cursor: isNextDisabled ? 'not-allowed' : 'pointer',
              opacity: isNextDisabled ? 0.32 : 1
            }}
          >
            ▶
          </button>
        </div>

        {/* CORPO SCORREVOLE */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          overflowY: 'auto',
          padding: '10px 18px 18px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {/* GATTO & TITOLO */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <img
              src={catSuccessImg}
              alt="Il Gatto Nero"
              width={64}
              height={112}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{
                height: '92px',
                width: 'auto',
                objectFit: 'contain',
                filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 12px rgba(139, 229, 116, 0.35))',
                marginBottom: '6px'
              }}
            />
            <div style={{
              fontFamily: 'var(--font-gothic)',
              fontSize: '13.5px',
              fontWeight: 800,
              color: '#8be574',
              lineHeight: 1.3
            }}>
              {data.catLetter.headline}
            </div>
          </div>

          {/* GRIGLIA 2x3 STATISTICHE */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px'
          }}>
            <LetterStatBox label="Pietre Verdi" value={String(data.successCount)} color="#8be574" />
            <LetterStatBox label="Chiavi Usate" value={`${data.keysUsed}/${data.keysPerMonth}`} color="#d8c615" />
            <LetterStatBox label="Imprevisti" value={String(data.cheatCount)} color="#f87171" />
            <LetterStatBox
              label="Allenamenti"
              value={String(data.workoutCount)}
              color="#c59b6d"
              delta={data.workoutDelta !== null ? `${data.workoutDelta > 0 ? '+' : ''}${data.workoutDelta} vs prec.` : null}
              deltaPositive={data.workoutDelta !== null && data.workoutDelta >= 0}
            />
            <LetterStatBox
              label="Riuscita Mese"
              value={data.adherenceRate !== null ? `${data.adherenceRate}%` : '—'}
              color="#f472b6"
              delta={data.adherenceDelta !== null ? `${data.adherenceDelta > 0 ? '+' : ''}${data.adherenceDelta}% vs prec.` : null}
              deltaPositive={data.adherenceDelta !== null && data.adherenceDelta >= 0}
            />
            <LetterStatBox label="Miglior Serie" value={`${data.bestMonthStreak} gg`} color="#93c5fd" />
          </div>

          {/* LETTERA IN PERGAMENA */}
          <div style={{
            backgroundColor: 'rgba(13, 35, 58, 0.85)',
            border: '1.2px dashed rgba(221, 202, 183, 0.45)',
            borderRadius: '16px',
            padding: '14px 14px',
            boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.45)'
          }}>
            <p style={{
              margin: 0,
              fontFamily: 'var(--font-body)',
              fontSize: '12.5px',
              lineHeight: 1.55,
              color: 'var(--coraline-parchment)',
              fontStyle: 'italic'
            }}>
              “{data.catLetter.body}”
            </p>
            <p style={{
              margin: '10px 0 0 0',
              paddingTop: '8px',
              borderTop: '1px solid rgba(221, 202, 183, 0.16)',
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              lineHeight: 1.4,
              color: 'rgba(216, 198, 21, 0.92)'
            }}>
              {data.catLetter.wybiePS}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHapticFeedback('selection');
              onClose();
            }}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '14px',
              border: '1.5px solid rgba(216, 198, 21, 0.55)',
              backgroundColor: 'rgba(216, 198, 21, 0.18)',
              color: 'var(--coraline-yellow)',
              fontFamily: 'var(--font-gothic)',
              fontSize: '12.5px',
              fontWeight: 800,
              letterSpacing: '0.5px',
              cursor: 'pointer'
            }}
          >
            Custodisci nel Diario ✦
          </button>
        </div>
      </div>
    </div>
  );
}

function LetterStatBox({ label, value, color, delta = null, deltaPositive = true }) {
  return (
    <div style={{
      backgroundColor: 'rgba(6, 18, 30, 0.85)',
      border: '1px solid rgba(55, 74, 92, 0.45)',
      borderRadius: '14px',
      padding: '10px 8px',
      textAlign: 'center'
    }}>
      <div style={{
        fontFamily: 'var(--font-gothic)',
        fontSize: '18px',
        fontWeight: 900,
        color,
        lineHeight: 1.1
      }}>
        {value}
      </div>
      <div style={{
        fontFamily: 'var(--font-gothic)',
        fontSize: '9.5px',
        fontWeight: 700,
        color: 'var(--coraline-parchment)',
        opacity: 0.82,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginTop: '3px'
      }}>
        {label}
      </div>
      {delta && (
        <div style={{
          fontSize: '9px',
          fontWeight: 700,
          color: deltaPositive ? '#8be574' : '#fca5a5',
          marginTop: '2px'
        }}>
          {delta}
        </div>
      )}
    </div>
  );
}
