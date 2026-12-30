import { render, screen } from '@testing-library/react';
import App from '../App';

describe('AutoIntel AI Frontend', () => {
  test('renders navigation and hero heading', () => {
    render(<App />);
    expect(screen.getByText(/Intelligent Used Car Valuation/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Price Valuation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Market Segments/i).length).toBeGreaterThan(0);
  });
});
