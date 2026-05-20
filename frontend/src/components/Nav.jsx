import React from 'react';
import { theme } from '../styles/theme';

const navStyle = {
  position: 'sticky',
  top: 0,
  zIndex: 100,
  backgroundColor: theme.colors.surface,
  borderBottom: `1px solid ${theme.colors.border}`,
  padding: '0 24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '52px',
  boxShadow: theme.shadow.sm,
};

const logoStyle = {
  fontFamily: theme.fonts.display,
  fontSize: '22px',
  color: theme.colors.text,
  letterSpacing: '-0.3px',
  cursor: 'pointer',
  userSelect: 'none',
};

const logoAccentStyle = {
  color: theme.colors.primary,
};

const navLinksStyle = {
  display: 'flex',
  gap: '4px',
};

const navLinkStyle = (active) => ({
  fontFamily: theme.fonts.body,
  fontSize: '14px',
  fontWeight: active ? '600' : '400',
  color: active ? theme.colors.primary : theme.colors.textSecondary,
  background: active ? theme.colors.primaryLight : 'transparent',
  border: 'none',
  borderRadius: theme.radius.md,
  padding: '6px 14px',
  cursor: 'pointer',
  transition: theme.transition,
  textDecoration: 'none',
});

export default function Nav({ page, onNavigate }) {
  return (
    <nav style={navStyle}>
      <div style={logoStyle} onClick={() => onNavigate('home')}>
        Chroma<span style={logoAccentStyle}>Ring</span>
      </div>
      <div style={navLinksStyle}>
        {[
          { id: 'home',  label: 'Play' },
          { id: 'rules', label: 'How to Play' },
        ].map(({ id, label }) => (
          <button
            key={id}
            style={navLinkStyle(page === id)}
            onClick={() => onNavigate(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}