import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FwiLoadingOverlay } from '../components/Map/FwiLoadingOverlay';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';

describe('FWI map loader', () => {
  it.each([Language.BS, Language.EN, Language.JA])('renders a centered click-through body status in %s', language => {
    const label = TRANSLATIONS[language].dashboard.loadingFwiRaster;
    const { container, unmount } = render(<FwiLoadingOverlay label={label} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(label);
    expect(status.parentElement).toBe(document.body);
    expect(container).toBeEmptyDOMElement();
    expect(status).toHaveClass('pointer-events-none', 'fixed', 'left-1/2', 'top-1/2', '-translate-x-1/2', '-translate-y-1/2');
    unmount();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
