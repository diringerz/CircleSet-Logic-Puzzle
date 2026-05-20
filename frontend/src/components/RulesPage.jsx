import React from 'react';
import { theme } from '../styles/theme';
import { GAME_MODE_DESCRIPTIONS } from '../constants';

const pageStyle = {
  maxWidth: '640px',
  margin: '0 auto',
  padding: '40px 24px 80px',
  fontFamily: theme.fonts.body,
};

const headingStyle = {
  fontFamily: theme.fonts.display,
  fontSize: '32px',
  color: theme.colors.text,
  marginBottom: '8px',
  letterSpacing: '-0.5px',
};

const subheadStyle = {
  fontSize: '15px',
  color: theme.colors.textSecondary,
  marginBottom: '36px',
};

const cardStyle = {
  backgroundColor: theme.colors.surface,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: theme.radius.xl,
  padding: '24px',
  marginBottom: '16px',
  boxShadow: theme.shadow.sm,
};

const cardTitleStyle = {
  fontFamily: theme.fonts.display,
  fontSize: '18px',
  color: theme.colors.text,
  marginBottom: '12px',
};

const textStyle = {
  fontSize: '14px',
  lineHeight: '1.7',
  color: theme.colors.textSecondary,
  margin: '0 0 10px',
};

const swatchRow = {
  display: 'flex',
  gap: '10px',
  flexWrap: 'wrap',
  marginTop: '12px',
};

const swatchStyle = (bg, text) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '6px 12px',
  borderRadius: theme.radius.full,
  backgroundColor: bg,
  color: text,
  fontSize: '13px',
  fontWeight: '600',
  fontFamily: theme.fonts.body,
});

const colorDot = (bg) => ({
  width: '12px',
  height: '12px',
  borderRadius: '50%',
  backgroundColor: bg,
  flexShrink: 0,
});

const modeCardStyle = (accent) => ({
  ...cardStyle,
  borderLeft: `4px solid ${accent}`,
});

const stepStyle = {
  display: 'flex',
  gap: '12px',
  marginBottom: '14px',
  alignItems: 'flex-start',
};

const stepNumStyle = {
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  backgroundColor: theme.colors.primary,
  color: '#fff',
  fontSize: '12px',
  fontWeight: '700',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  marginTop: '1px',
  fontFamily: theme.fonts.body,
};

const steps = [
  'Tap any piece on the board to select it — it will highlight.',
  'Tap a second piece to confirm the swap in the prompt below the board.',
  'Press "Confirm Swap" to execute, or tap elsewhere to cancel.',
  'Use Undo to reverse your last move, or Reset to start over.',
  'Solve the puzzle before time runs out — your best time is saved!',
];

export default function RulesPage() {
  return (
    <div style={pageStyle}>
      <h1 style={headingStyle}>How to Play</h1>
      <p style={subheadStyle}>ChromaRing is a daily color puzzle. Three challenges, one board.</p>

      {/* The board */}
      <div style={cardStyle}>
        <div style={cardTitleStyle}>The Board</div>
        <p style={textStyle}>
          The board consists of <strong>4 concentric rings</strong>, each split into <strong>4 sectors</strong>,
          giving 16 pieces total. Each piece is one of four colors:
        </p>
        <div style={swatchRow}>
          {[
            { label: 'Red',    bg: '#E8412A', text: '#fff' },
            { label: 'Yellow', bg: '#F5C518', text: '#191919' },
            { label: 'Green',  bg: '#057642', text: '#fff' },
            { label: 'Blue',   bg: '#0A66C2', text: '#fff' },
          ].map(c => (
            <div key={c.label} style={swatchStyle(c.bg, c.text)}>
              <div style={colorDot(c.bg === '#F5C518' ? '#D4A800' : c.bg)} />
              {c.label}
            </div>
          ))}
        </div>
      </div>

      {/* How to swap */}
      <div style={cardStyle}>
        <div style={cardTitleStyle}>Making a Move</div>
        {steps.map((s, i) => (
          <div key={i} style={stepStyle}>
            <div style={stepNumStyle}>{i + 1}</div>
            <p style={{ ...textStyle, margin: 0 }}>{s}</p>
          </div>
        ))}
      </div>

      {/* Game modes */}
      <div style={modeCardStyle(theme.colors.primary)}>
        <div style={cardTitleStyle}>🎯 Classic</div>
        <p style={textStyle}>{GAME_MODE_DESCRIPTIONS['main']}</p>
        <p style={textStyle}>
          Think of it like a circular Sudoku — every ring and every sector is a Latin square of colors.
        </p>
      </div>

      <div style={modeCardStyle(theme.colors.success)}>
        <div style={cardTitleStyle}>💚 Bonus: Rings</div>
        <p style={textStyle}>{GAME_MODE_DESCRIPTIONS['rings']}</p>
        <p style={textStyle}>
          Starting from the same scrambled board, group all pieces of the same color into one ring.
        </p>
      </div>

      <div style={modeCardStyle(theme.colors.warning)}>
        <div style={cardTitleStyle}>🟠 Bonus: Sectors</div>
        <p style={textStyle}>{GAME_MODE_DESCRIPTIONS['sectors']}</p>
        <p style={textStyle}>
          Starting from the same scrambled board, group all pieces of the same color into one sector slice.
        </p>
      </div>

      {/* Tips */}
      <div style={cardStyle}>
        <div style={cardTitleStyle}>Tips</div>
        <p style={textStyle}>• Each puzzle is unique to the day — a new challenge every 24 hours.</p>
        <p style={textStyle}>• Your completion is saved locally — you can only solve each mode once per day.</p>
        <p style={textStyle}>• The stopwatch starts on your first move. Solve faster to top your personal best.</p>
        <p style={textStyle}>• There is no hints feature by design — use Undo freely instead.</p>
      </div>
    </div>
  );
}