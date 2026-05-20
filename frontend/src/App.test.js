import { render, screen } from '@testing-library/react';
import App from './App';

test('renders ChromaRing heading', () => {
  render(<App />);
  expect(screen.getByText(/ChromaRing/i)).toBeInTheDocument();
});