import React, { useState, useEffect, useCallback, useRef } from 'react';
import { theme } from '../styles/theme';
import { GAME_MODE, GAME_MODE_LABELS, GAME_MODE_DESCRIPTIONS } from '../constants';
import {swapPieces, checkWin, numericToColorGrid, pieceLabel } from '../utils/gameUtils';
import { getTodayString, formatDateDisplay, formatTime } from '../utils/dateUtils';
import { saveState, loadState, markSolved } from '../utils/storage';

// ─── Board geometry ───────────────────────────────────────────────────────────
const CX = 160, CY = 160, SIZE = 320;
const RADII  = [44, 82, 120, 155];
const INNERS = [0,  44, 82,  120];

const PIECE_COLORS = {
  Red:    { fill: '#E8412A', stroke: '#C1341E', label: '#fff' },
  Yellow: { fill: '#F5C518', stroke: '#D4A800', label: '#191919' },
  Green:  { fill: '#057642', stroke: '#045C33', label: '#fff' },
  Blue:   { fill: '#0A66C2', stroke: '#004182', label: '#fff' },
};

function sectorAngles(s) {
  const step = (Math.PI * 2) / 4;
  return {
    a0: -Math.PI / 2 + s * step,
    a1: -Math.PI / 2 + (s + 1) * step,
  };
}

function pieceCenter(ring, sector) {
  const { a0, a1 } = sectorAngles(sector);
  const am = (a0 + a1) / 2;
  const rm = (INNERS[ring] + RADII[ring]) / 2;
  return { x: CX + rm * Math.cos(am), y: CY + rm * Math.sin(am) };
}

function polarToRingSector(px, py) {
  const dx = px - CX, dy = py - CY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const angle = ((Math.atan2(dy, dx) + Math.PI * 2.5) % (Math.PI * 2));
  const sector = Math.floor(angle / (Math.PI / 2)) % 4;
  for (let r = 0; r < 4; r++) {
    if (dist >= INNERS[r] && dist < RADII[r]) return { ring: r, sector };
  }
  return null;
}

// ─── SVG Board ────────────────────────────────────────────────────────────────
function Board({ grid, selected, pending, onPieceClick, solved }) {

  const handleClick = useCallback((e) => {
    if (solved) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = SIZE / rect.width;
    const scaleY = SIZE / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top)  * scaleY;
    const hit = polarToRingSector(px, py);
    if (hit) onPieceClick(hit);
  }, [onPieceClick, solved]);

  const pieces = [];
  for (let r = 0; r < 4; r++) {
    for (let s = 0; s < 4; s++) {
      const { a0, a1 } = sectorAngles(s);
      const outerR = RADII[r];
      const innerR = INNERS[r];
      const color  = grid[r][s];
      const { fill, stroke } = PIECE_COLORS[color];
      const isSelected = (selected && selected.ring === r && selected.sector === s) ||
                   (pending  && pending.ring  === r && pending.sector  === s);

      // Arc path
      const ox1 = CX + outerR * Math.cos(a0), oy1 = CY + outerR * Math.sin(a0);
      const ox2 = CX + outerR * Math.cos(a1), oy2 = CY + outerR * Math.sin(a1);
      const ix1 = CX + innerR * Math.cos(a1), iy1 = CY + innerR * Math.sin(a1);
      const ix2 = CX + innerR * Math.cos(a0), iy2 = CY + innerR * Math.sin(a0);
      const largeArc = 0; // 90° sectors

      let d;
      if (innerR === 0) {
        d = `M ${CX} ${CY} L ${ox1} ${oy1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${ox2} ${oy2} Z`;
      } else {
        d = `M ${ox1} ${oy1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${ox2} ${oy2}
             L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;
      }

      const center = pieceCenter(r, s);

      pieces.push(
        <g key={`${r}-${s}`} style={{ cursor: solved ? 'default' : 'pointer' }}>
          <path
            d={d}
            fill={fill}
            stroke={isSelected ? '#FFFFFF' : stroke}
            strokeWidth={isSelected ? 3 : 0.8}
            style={{
              filter: isSelected ? `drop-shadow(0 0 6px ${fill})` : 'none',
              opacity: solved ? 0.92 : 1,
              transition: 'all 0.15s ease',
            }}
          />
          {/* Color initial label */}
          <text
            x={center.x}
            y={center.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={r === 0 ? 9 : 11}
            fontWeight="700"
            fontFamily={theme.fonts.body}
            fill={PIECE_COLORS[color].label}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            {color[0]}
          </text>
        </g>
      );
    }
  }

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      onClick={handleClick}
      style={{
        maxWidth: '340px',
        display: 'block',
        margin: '0 auto',
        cursor: solved ? 'default' : 'pointer',
        borderRadius: '50%',
        transition: 'opacity 0.3s',
      }}
    >
      {/* Background circle */}
      <circle cx={CX} cy={CY} r={RADII[3] + 4} fill="#F3F2EF" stroke={theme.colors.border} strokeWidth="1" />
      {pieces}
      {/* Center dot */}
      <circle cx={CX} cy={CY} r={5} fill={theme.colors.surface} stroke={theme.colors.border} strokeWidth="1" />
      {/* Win overlay ring */}
      {solved && (
        <circle cx={CX} cy={CY} r={RADII[3] + 2} fill="none" stroke={theme.colors.success} strokeWidth="3" opacity="0.6" />
      )}
    </svg>
  );
}

// ─── Stopwatch ────────────────────────────────────────────────────────────────
function useStopwatch(running) {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  return [elapsed, setElapsed];
}

// ─── Game Mode Tab ────────────────────────────────────────────────────────────
function ModeTab({ mode, active, solved, onClick }) {
  const colors = {
    [GAME_MODE.MAIN]:    theme.colors.primary,
    [GAME_MODE.RINGS]:   theme.colors.success,
    [GAME_MODE.SECTORS]: theme.colors.warning,
  };
  const accent = colors[mode];
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '8px 4px',
        border: 'none',
        borderBottom: active ? `3px solid ${accent}` : '3px solid transparent',
        background: 'transparent',
        cursor: 'pointer',
        fontFamily: theme.fonts.body,
        fontSize: '13px',
        fontWeight: active ? '600' : '400',
        color: active ? accent : theme.colors.textMuted,
        transition: theme.transition,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2px',
      }}
    >
      <span>{GAME_MODE_LABELS[mode]}</span>
      {solved && <span style={{ fontSize: '10px', color: theme.colors.success }}>✓ Done</span>}
    </button>
  );
}

// ─── Main GamePage ─────────────────────────────────────────────────────────────
export default function GamePage() {
  const today = getTodayString();
  const [puzzleData, setPuzzleData] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  const [mode, setMode]           = useState(GAME_MODE.MAIN);
  const [grid, setGrid]           = useState(null);
  const [history, setHistory]     = useState([]);  // stack of grids
  const [moves, setMoves]         = useState(0);
  const [selected, setSelected]   = useState(null);
  const [pending, setPending]     = useState(null); // second selected piece awaiting confirm
  const [solved, setSolved]       = useState(false);
  const [timerOn, setTimerOn]     = useState(false);
  const [elapsed, setElapsed]     = useStopwatch(timerOn);
  const [solvedInfo, setSolvedInfo] = useState(null); // { moves, elapsed }
  const [copied, setCopied]         = useState(false);

  // Load puzzle from public folder
  useEffect(() => {
    fetch('/scheduled_puzzles.json')
      .then(r => r.json())
      .then(data => {
        const puzzle = data.find(p => p.date === today);
        if (!puzzle) {
          setError(`No puzzle found for today (${today}).`);
        } else {
          setPuzzleData(puzzle);
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Could not load puzzle data.');
        setLoading(false);
      });
  }, [today]);

  // When puzzle or mode changes, restore or init state
  useEffect(() => {
    if (!puzzleData) return;
    const saved = loadState(today, mode);
    const baseGrid = numericToColorGrid(puzzleData.start);

    if (saved?.solved) {
      setGrid(saved.grid || baseGrid);
      setMoves(saved.moves || 0);
      setElapsed(saved.elapsedSeconds || 0);
      setSolved(true);
      setSolvedInfo({ moves: saved.moves, elapsed: saved.elapsedSeconds });
      setTimerOn(false); // already solved, timer stays off
    } else if (saved?.grid) {
      setGrid(saved.grid);
      setMoves(saved.moves || 0);
      setElapsed(saved.elapsedSeconds || 0);
      setSolved(false);
      setSolvedInfo(null);
      setHistory(saved.history || []);
      setTimerOn(true); // resume timer
    } else {
      setGrid(baseGrid);
      setMoves(0);
      setElapsed(0);
      setHistory([]);
      setSolved(false);
      setSolvedInfo(null);
      setTimerOn(true); // start timer immediately on load
    }
    setSelected(null);
    setPending(null);
  }, [puzzleData, mode, today, setGrid, setMoves, setElapsed, setHistory, setSolved, setSolvedInfo, setTimerOn]);

  // Autosave on state change
  useEffect(() => {
    if (!grid || !puzzleData) return;
    saveState(today, mode, { grid, history, moves, elapsedSeconds: elapsed, solved });
  }, [grid, history, moves, elapsed, solved, today, mode, puzzleData]);

  const handlePieceClick = useCallback((hit) => {
    if (solved) return;

    if (!selected) {
      setSelected(hit);
      setPending(null);
      return;
    }

    // Same piece — deselect
    if (selected.ring === hit.ring && selected.sector === hit.sector) {
      setSelected(null);
      setPending(null);
      return;
    }

    // Two different pieces selected — show confirm prompt
    setPending(hit);
  }, [selected, solved]);

  const confirmSwap = useCallback(() => {
    if (!selected || !pending) return;

    const nextGrid = swapPieces(grid, selected, pending);
    setHistory(h => [...h, grid]);
    setGrid(nextGrid);
    setMoves(m => m + 1);
    setSelected(null);
    setPending(null);

    // Check win
    if (checkWin(nextGrid, mode)) {
      setTimerOn(false);
      setSolved(true);
      setSolvedInfo({ moves: moves + 1, elapsed });
      markSolved(today, mode, moves + 1, elapsed);
    }
  }, [selected, pending, grid, mode, moves, elapsed, today]);

  const cancelSwap = useCallback(() => {
    setSelected(null);
    setPending(null);
  }, []);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setGrid(prev);
    setHistory(h => h.slice(0, -1));
    setMoves(m => Math.max(0, m - 1));
    setSelected(null);
    setPending(null);
  }, [history]);

  const reset = useCallback(() => {
    if (!puzzleData) return;
    setGrid(numericToColorGrid(puzzleData.start));
    setHistory([]);
    setMoves(0);
    // elapsed and timerOn intentionally not reset — timer keeps running
    setSelected(null);
    setPending(null);
    setSolved(false);
    setSolvedInfo(null);
  }, [puzzleData]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setSelected(null);
    setPending(null);
  };

  const copyStats = useCallback(() => {
    const modeEmoji = {
      [GAME_MODE.MAIN]:    '🎯',
      [GAME_MODE.RINGS]:   '💚',
      [GAME_MODE.SECTORS]: '🟠',
    }[mode];
    const minSwapsLine = mode === GAME_MODE.MAIN
      ? `\nMin swaps: ${puzzleData?.min_swaps ?? '?'}`
      : '';
    const text = [
      `ChromaRing — ${today}`,
      `${modeEmoji} ${GAME_MODE_LABELS[mode]}`,
      `Moves: ${solvedInfo?.moves}`,
      `Time: ${formatTime(solvedInfo?.elapsed ?? 0)}${minSwapsLine}`,
      ``,
      `Play at chromaring.app`,
    ].join('\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [mode, today, puzzleData, solvedInfo]);

  // ── Render helpers ────────────────────────────────────────────────────────
  const modeColors = {
    [GAME_MODE.MAIN]:    theme.colors.primary,
    [GAME_MODE.RINGS]:   theme.colors.success,
    [GAME_MODE.SECTORS]: theme.colors.warning,
  };
  const accent = modeColors[mode];

  const isModesSolved = (m) => {
    const saved = loadState(today, m);
    return saved?.solved === true;
  };

  if (loading) return (
    <div style={{ padding: '60px 24px', textAlign: 'center', fontFamily: theme.fonts.body, color: theme.colors.textMuted }}>
      Loading today's puzzle…
    </div>
  );

  if (error) return (
    <div style={{ padding: '60px 24px', textAlign: 'center', fontFamily: theme.fonts.body, color: theme.colors.warning }}>
      {error}
    </div>
  );

  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', padding: '20px 16px 80px', fontFamily: theme.fonts.body }}>

      {/* Date */}
      <div style={{ textAlign: 'center', marginBottom: '4px' }}>
        <span style={{ fontSize: '13px', color: theme.colors.textMuted }}>
          {formatDateDisplay(today)}
        </span>
      </div>

      {/* Mode tabs */}
      <div style={{
        display: 'flex',
        borderBottom: `1px solid ${theme.colors.border}`,
        marginBottom: '20px',
        backgroundColor: theme.colors.surface,
        borderRadius: `${theme.radius.lg} ${theme.radius.lg} 0 0`,
      }}>
        {Object.values(GAME_MODE).map(m => (
          <ModeTab
            key={m}
            mode={m}
            active={mode === m}
            solved={isModesSolved(m)}
            onClick={() => switchMode(m)}
          />
        ))}
      </div>

      {/* Mode description */}
      <div style={{
        textAlign: 'center',
        fontSize: '13px',
        color: theme.colors.textSecondary,
        marginBottom: '16px',
        padding: '8px 12px',
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radius.md,
        border: `1px solid ${theme.colors.border}`,
      }}>
        {GAME_MODE_DESCRIPTIONS[mode]}
      </div>

      {/* Stats row: moves + timer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        padding: '10px 16px',
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radius.lg,
        border: `1px solid ${theme.colors.border}`,
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: '700', color: theme.colors.text, fontFamily: theme.fonts.mono }}>{moves}</div>
          <div style={{ fontSize: '11px', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Moves</div>
        </div>
        <div style={{ width: '1px', height: '32px', backgroundColor: theme.colors.border }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: '700', color: timerOn ? accent : theme.colors.text, fontFamily: theme.fonts.mono }}>
            {formatTime(elapsed)}
          </div>
          <div style={{ fontSize: '11px', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Time</div>
        </div>
        {mode === GAME_MODE.MAIN && <>
          <div style={{ width: '1px', height: '32px', backgroundColor: theme.colors.border }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: '700', color: theme.colors.text, fontFamily: theme.fonts.mono }}>
              {puzzleData?.min_swaps ?? '—'}
            </div>
            <div style={{ fontSize: '11px', color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Min swaps</div>
          </div>
        </>}
      </div>

      {/* Board */}
      {grid && (
        <div style={{
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.xl,
          border: `1px solid ${theme.colors.border}`,
          padding: '20px',
          marginBottom: '12px',
          boxShadow: solved ? `0 0 0 3px ${theme.colors.successLight}` : theme.shadow.sm,
          transition: 'box-shadow 0.3s ease',
        }}>
          <Board
            grid={grid}
            selected={selected}
            pending={pending}
            onPieceClick={handlePieceClick}
            solved={solved}
          />
        </div>
      )}

      {/* Swap confirm prompt */}
      {selected && pending && !solved && (
        <div style={{
          backgroundColor: theme.colors.surface,
          border: `1px solid ${accent}`,
          borderRadius: theme.radius.lg,
          padding: '14px 16px',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          boxShadow: `0 0 0 3px ${accent}22`,
        }}>
          <span style={{ fontSize: '13px', color: theme.colors.textSecondary, flex: 1 }}>
            Swap <strong style={{ color: PIECE_COLORS[grid[selected.ring][selected.sector]].fill }}>
              {grid[selected.ring][selected.sector]}
            </strong> ({pieceLabel(selected.ring, selected.sector)}) with{' '}
            <strong style={{ color: PIECE_COLORS[grid[pending.ring][pending.sector]].fill }}>
              {grid[pending.ring][pending.sector]}
            </strong> ({pieceLabel(pending.ring, pending.sector)})?
          </span>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <button
              onClick={cancelSwap}
              style={{
                padding: '6px 12px', border: `1px solid ${theme.colors.border}`,
                borderRadius: theme.radius.md, background: 'transparent',
                color: theme.colors.textSecondary, cursor: 'pointer',
                fontSize: '13px', fontFamily: theme.fonts.body,
              }}
            >
              Cancel
            </button>
            <button
              onClick={confirmSwap}
              style={{
                padding: '6px 14px', border: 'none',
                borderRadius: theme.radius.md, background: accent,
                color: '#fff', cursor: 'pointer', fontWeight: '600',
                fontSize: '13px', fontFamily: theme.fonts.body,
              }}
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {/* First piece selected prompt */}
      {selected && !pending && !solved && (
        <div style={{
          textAlign: 'center',
          fontSize: '13px',
          color: theme.colors.textSecondary,
          marginBottom: '12px',
          padding: '10px',
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.md,
          border: `1px solid ${theme.colors.border}`,
        }}>
          <strong style={{ color: PIECE_COLORS[grid[selected.ring][selected.sector]].fill }}>
            {grid[selected.ring][selected.sector]}
          </strong>{' '}
          selected — tap another piece to swap, or tap it again to deselect.
        </div>
      )}

      {/* Win banner */}
      {solved && solvedInfo && (
        <div style={{
          backgroundColor: theme.colors.successLight,
          border: `1px solid ${theme.colors.success}`,
          borderRadius: theme.radius.lg,
          padding: '16px',
          marginBottom: '12px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '24px', marginBottom: '4px' }}>🎉</div>
          <div style={{ fontFamily: theme.fonts.display, fontSize: '18px', color: theme.colors.success, marginBottom: '4px' }}>
            Puzzle Solved!
          </div>
          <div style={{ fontSize: '13px', color: theme.colors.textSecondary, marginBottom: '12px' }}>
            {solvedInfo.moves} moves · {formatTime(solvedInfo.elapsed)}
            {mode === GAME_MODE.MAIN && (
              <span style={{ marginLeft: '6px', color: theme.colors.textMuted }}>
                · min {puzzleData?.min_swaps ?? '?'} swaps
              </span>
            )}
          </div>
          <button
            onClick={copyStats}
            style={{
              padding: '7px 18px',
              borderRadius: theme.radius.full,
              border: `1px solid ${copied ? theme.colors.success : theme.colors.border}`,
              background: copied ? theme.colors.success : theme.colors.surface,
              color: copied ? '#fff' : theme.colors.textSecondary,
              fontFamily: theme.fonts.body,
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {copied ? '✓ Copied!' : '⎘ Copy result'}
          </button>
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <button
          onClick={undo}
          disabled={history.length === 0 || solved}
          style={{
            flex: 1, padding: '10px', border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.lg, background: theme.colors.surface,
            color: history.length === 0 || solved ? theme.colors.textMuted : theme.colors.text,
            cursor: history.length === 0 || solved ? 'not-allowed' : 'pointer',
            fontFamily: theme.fonts.body, fontSize: '14px', fontWeight: '500',
            transition: theme.transition,
          }}
        >
          ↩ Undo
        </button>
        <button
          onClick={reset}
          disabled={solved}
          style={{
            flex: 1, padding: '10px', border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radius.lg, background: theme.colors.surface,
            color: solved ? theme.colors.textMuted : theme.colors.text,
            cursor: solved ? 'not-allowed' : 'pointer',
            fontFamily: theme.fonts.body, fontSize: '14px', fontWeight: '500',
            transition: theme.transition,
          }}
        >
          ↺ Reset
        </button>
      </div>
    </div>
  );
}