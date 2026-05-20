import React from 'react';
import { theme } from '../styles/theme';
import { getTodayString, formatDateDisplay } from '../utils/dateUtils';
import { GAME_MODE, GAME_MODE_LABELS, GAME_MODE_DESCRIPTIONS } from '../constants';
import { loadState } from '../utils/storage';
import { formatTime } from '../utils/dateUtils';

const MODE_ACCENTS = {
  [GAME_MODE.MAIN]:    { color: theme.colors.primary,  light: theme.colors.primaryLight,  icon: '🎯' },
  [GAME_MODE.RINGS]:   { color: theme.colors.success,  light: theme.colors.successLight,  icon: '💚' },
  [GAME_MODE.SECTORS]: { color: theme.colors.warning,  light: theme.colors.warningLight,  icon: '🟠' },
};

function ModeCard({ mode, today, onPlay }) {
  const saved  = loadState(today, mode);
  const done   = saved?.solved === true;
  const accent = MODE_ACCENTS[mode];

  return (
    <div style={{
      backgroundColor: done ? accent.light : theme.colors.surface,
      border: `1px solid ${done ? accent.color : theme.colors.border}`,
      borderRadius: theme.radius.xl,
      padding: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px',
      boxShadow: theme.shadow.sm,
      transition: theme.transition,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <span style={{ fontSize: '28px' }}>{accent.icon}</span>
        <div>
          <div style={{ fontWeight: '600', fontSize: '15px', color: theme.colors.text, marginBottom: '2px' }}>
            {GAME_MODE_LABELS[mode]}
          </div>
          <div style={{ fontSize: '12px', color: theme.colors.textSecondary }}>
            {GAME_MODE_DESCRIPTIONS[mode]}
          </div>
          {done && (
            <div style={{ fontSize: '12px', color: accent.color, marginTop: '4px', fontWeight: '500' }}>
              ✓ Solved · {saved.moves} moves · {formatTime(saved.elapsedSeconds)}
            </div>
          )}
        </div>
      </div>
      <button
        onClick={() => onPlay(mode)}
        style={{
          padding: '8px 18px',
          borderRadius: theme.radius.full,
          border: done ? `1px solid ${accent.color}` : 'none',
          background: done ? 'transparent' : accent.color,
          color: done ? accent.color : '#fff',
          fontFamily: theme.fonts.body,
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer',
          flexShrink: 0,
          transition: theme.transition,
        }}
      >
        {done ? 'Review' : 'Play'}
      </button>
    </div>
  );
}

export default function HomePage({ onNavigate }) {
  const today = getTodayString();

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '32px 16px 80px', fontFamily: theme.fonts.body }}>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{
          fontFamily: theme.fonts.display,
          fontSize: '40px',
          color: theme.colors.text,
          letterSpacing: '-1px',
          marginBottom: '4px',
          lineHeight: 1.1,
        }}>
          Chroma<span style={{ color: theme.colors.primary }}>Ring</span>
        </h1>
        <p style={{ fontSize: '14px', color: theme.colors.textSecondary, marginBottom: '6px' }}>
          A new color puzzle every day
        </p>
        <span style={{
          display: 'inline-block',
          fontSize: '12px',
          color: theme.colors.textMuted,
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
          borderRadius: theme.radius.full,
          padding: '4px 12px',
        }}>
          {formatDateDisplay(today)}
        </span>
      </div>

      {/* Mode cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
        {Object.values(GAME_MODE).map(m => (
          <ModeCard
            key={m}
            mode={m}
            today={today}
            onPlay={(mode) => onNavigate('game', mode)}
          />
        ))}
      </div>

      {/* How to play nudge */}
      <div style={{
        textAlign: 'center',
        padding: '16px',
        backgroundColor: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
        borderRadius: theme.radius.xl,
      }}>
        <p style={{ fontSize: '13px', color: theme.colors.textSecondary, marginBottom: '10px' }}>
          First time? Learn how ChromaRing works.
        </p>
        <button
          onClick={() => onNavigate('rules')}
          style={{
            padding: '8px 20px',
            borderRadius: theme.radius.full,
            border: `1px solid ${theme.colors.primary}`,
            background: 'transparent',
            color: theme.colors.primary,
            fontFamily: theme.fonts.body,
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
          }}
        >
          How to Play →
        </button>
      </div>
      <footer style={{
        textAlign: "center",
        padding: "16px",
        fontSize: 13,
        color: theme.colors.textSecondary,
        borderTop: `1px solid ${theme.colors.border}`,
      }}>
        Made by <a
          href="https://www.linkedin.com/in/zachary-diringer-27b945265/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontWeight: 600, color: 'blue', textDecoration: "none" }}
        >Zachary Diringer</a>
      </footer>
    </div>
  );
}