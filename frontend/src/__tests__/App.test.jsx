import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';
import ValuationPage from '../pages/ValuationPage';
import RecommendPage from '../pages/RecommendPage';
import { mlApi } from '../services/api';

describe('AutoIntel AI Frontend', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders navigation and hero heading', () => {
    render(<App />);
    expect(screen.getByText(/Intelligent Used Car Valuation/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Price Valuation/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Market Segments/i).length).toBeGreaterThan(0);
  });

  test('ValuationPage strips asking_price and displays error gracefully on failure', async () => {
    vi.spyOn(mlApi, 'getMetadata').mockResolvedValue({
      brand_options: ['Hyundai'],
      models_by_brand: { Hyundai: ['i20'] },
      fuel_options: ['Petrol'],
      transmission_options: ['Manual'],
      seller_options: ['Individual'],
    });
    const predictSpy = vi.spyOn(mlApi, 'predictPrice').mockRejectedValue({
      response: { data: { error: 'Mock backend error' } },
    });

    render(
      <MemoryRouter>
        <ValuationPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Predict Price & Interval/i }));

    await waitFor(() => {
      expect(predictSpy).toHaveBeenCalledTimes(1);
    });
    const sentPayload = predictSpy.mock.calls[0][0];
    expect(sentPayload).not.toHaveProperty('asking_price');
    expect(sentPayload.max_power).toBe(81.86);
    expect(await screen.findByText(/Mock backend error/i)).toBeInTheDocument();
  });

  test('RecommendPage renders diversity filters and handles search results', async () => {
    vi.spyOn(mlApi, 'getMetadata').mockResolvedValue({ brand_options: ['Maruti', 'Hyundai'] });
    const recSpy = vi.spyOn(mlApi, 'recommendCars').mockResolvedValue({
      recommendations: [],
      total_candidates: 0,
      unique_models_returned: 0,
      unique_brands_returned: 0,
      diversity_fallback_used: false,
      listing_notice: 'Historical CarDekho dataset listings (not live dealer inventory).',
      latency_ms: 12.5,
    });

    render(
      <MemoryRouter>
        <RecommendPage />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Recommend/i }));
    await waitFor(() => expect(recSpy).toHaveBeenCalledTimes(1));
    expect(recSpy.mock.calls[0][0]).toMatchObject({ diversify: true, max_per_model: 2, sort_by: 'relevance' });
    expect(await screen.findByText(/No vehicles match all mandatory constraints/i)).toBeInTheDocument();
  });
});
