'use client';

import { useMemo, useState } from 'react';

const RETAILERS = [
  { name: 'Amazon', url: 'https://www.amazon.com' },
  { name: 'Walmart', url: 'https://www.walmart.com' },
  { name: 'Target', url: 'https://www.target.com' },
  { name: 'Best Buy', url: 'https://www.bestbuy.com' },
  { name: 'eBay', url: 'https://www.ebay.com' },
  { name: 'Costco', url: 'https://www.costco.com' },
  { name: 'Home Depot', url: 'https://www.homedepot.com' },
  { name: "Macy's", url: 'https://www.macys.com' },
  { name: "Kohl's", url: 'https://www.kohls.com' },
  { name: 'Wayfair', url: 'https://www.wayfair.com' },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);

// Mock async call helps keep wiring ready for real APIs later.
const mockFetchComparisons = async (query) => {
  const normalizedQuery = query.trim().toLowerCase();
  return new Promise((resolve) => {
    const seededBase = normalizedQuery.length || 1;
    const results = RETAILERS.map((retailer, index) => {
      const variance = (index + 1) * 0.75;
      const price =
        Math.max(12, seededBase * 2 + 20 + Math.sin(index + seededBase) * 15) + variance;
      const shipping = price > 50 ? 0 : 4.99 + (index % 3) * 2;

      return {
        retailer: retailer.name,
        url: retailer.url,
        title: `Top result for ${retailer.name}`,
        price: Number(price.toFixed(2)),
        shipping: Number(shipping.toFixed(2)),
        availability: index % 5 === 0 ? 'Limited stock' : 'In stock',
        deliveryEstimate: `${2 + (index % 4)}-${4 + (index % 4)} days`,
        rating: Number((4.1 + Math.cos(index) * 0.4).toFixed(1)),
      };
    });

    setTimeout(() => resolve(results), 550);
  });
};

const fetchFromBackend = async (query) => {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`API responded with ${response.status}: ${message}`);
  }

  return response.json();
};

const IntegrationStatus = ({ meta }) => {
  const hasProviderMeta = Boolean(meta?.providers);
  const hasError = Boolean(meta?.error);

  if (!hasProviderMeta && !hasError && meta?.mode !== 'api' && meta?.mode !== 'api-fallback') {
    return null;
  }

  const { succeeded = [], failed = [], inactive = [] } = meta?.providers ?? {};
  const noStatus = succeeded.length === 0 && failed.length === 0 && inactive.length === 0;

  if (noStatus && meta.mode !== 'api' && meta.mode !== 'api-fallback') {
    if (!hasError) {
      return null;
    }
  }

  return (
    <div className="card integration-card">
      <h2>Integration status</h2>
      {meta.mode === 'mock' && (
        <p className="integration-note">
          Using demo data. Configure API credentials to see live pricing.
        </p>
      )}
      {meta.mode === 'api-fallback' && (
        <p className="integration-note">
          No live providers returned results. Showing demo data so the UI stays populated.
        </p>
      )}
      {hasError && (
        <p className="integration-note" style={{ color: '#dc2626' }}>
          Last live request failed: {meta.error}
        </p>
      )}
      {meta.note && <p className="integration-note">{meta.note}</p>}
      <div className="integration-columns">
        <div>
          <strong>Active</strong>
          {succeeded.length === 0 ? (
            <p className="integration-empty">None configured</p>
          ) : (
            <ul>
              {succeeded.map((provider) => (
                <li key={provider.id}>
                  <span className="status-pill success" />
                  {provider.name} · {provider.itemCount} matches
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <strong>Failed</strong>
          {failed.length === 0 ? (
            <p className="integration-empty">None</p>
          ) : (
            <ul>
              {failed.map((provider) => (
                <li key={provider.id}>
                  <span className="status-pill warning" />
                  {provider.name} · {provider.error}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <strong>Pending setup</strong>
          {inactive.length === 0 ? (
            <p className="integration-empty">Fully configured</p>
          ) : (
            <ul>
              {inactive.map((provider) => (
                <li key={provider.id}>
                  <span className="status-pill idle" />
                  {provider.name} · {provider.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

const Highlights = ({ results }) => {
  const sortedByPrice = [...results].sort((a, b) => a.price - b.price);
  const cheapest = sortedByPrice[0];
  const average =
    results.reduce((sum, item) => sum + item.price, 0) / results.length || 0;
  const priceSpread =
    sortedByPrice[sortedByPrice.length - 1].price - cheapest.price;

  return (
    <div className="card">
      <h2>Price Highlights</h2>
      <div className="metrics-grid">
        <div className="metric-card">
          <strong>{formatCurrency(cheapest.price)}</strong>
          <span>
            Best price at{' '}
            <a href={cheapest.url} target="_blank" rel="noreferrer">
              {cheapest.retailer}
            </a>
          </span>
        </div>
        <div className="metric-card">
          <strong>{formatCurrency(average)}</strong>
          <span>Average price across retailers</span>
        </div>
        <div className="metric-card">
          <strong>{formatCurrency(priceSpread)}</strong>
          <span>Spread between lowest and highest</span>
        </div>
      </div>
    </div>
  );
};

const PriceTable = ({ results }) => (
  <div className="card">
    <h2>Retailer Breakdown</h2>
    <table className="results-table">
      <thead>
        <tr>
          <th>Retailer</th>
          <th>Product</th>
          <th>Price</th>
          <th>Shipping</th>
          <th>Availability</th>
          <th>Delivery</th>
          <th>Rating</th>
        </tr>
      </thead>
      <tbody>
        {results.map((item) => (
          <tr key={`${item.retailer}-${item.url}`}>
            <td>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.retailer}
              </a>
            </td>
            <td>
              {item.title ? (
                <div className="product-name">{item.title}</div>
              ) : (
                <span className="product-name product-name--placeholder">
                  Top result for this retailer
                </span>
              )}
            </td>
            <td>{formatCurrency(item.price)}</td>
            <td>
              {item.shipping === null
                ? '—'
                : item.shipping === 0
                ? 'Free'
                : formatCurrency(item.shipping)}
            </td>
            <td>{item.availability ?? '—'}</td>
            <td>{item.deliveryEstimate ?? '—'}</td>
            <td>{item.rating ? `${item.rating.toFixed(1)} ★` : '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({
    mode: 'api',
    providers: undefined,
  });

  const resolveComparisons = async (searchTerm) => {
    try {
      const payload = await fetchFromBackend(searchTerm);
      const hasLiveResults = payload.results?.length > 0;

      if (hasLiveResults) {
        return {
          results: payload.results,
          meta: {
            mode: 'api',
            providers: payload.providers,
            generatedAt: payload.generatedAt,
            note: payload.note,
          },
        };
      }

      return {
        results: await mockFetchComparisons(searchTerm),
        meta: {
          mode: 'api-fallback',
          providers: payload.providers,
          generatedAt: payload.generatedAt,
          note: payload.note,
        },
      };
    } catch (err) {
      console.error(err);
      return {
        results: await mockFetchComparisons(searchTerm),
        meta: {
          mode: 'mock',
          error: err.message,
        },
      };
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setError('Please enter a product to compare.');
      return;
    }

    setError('');
    setIsSearching(true);

    try {
      const comparisonResults = await resolveComparisons(trimmed);
      setResults(comparisonResults.results);
      setMeta(comparisonResults.meta);
    } catch (err) {
      setError('Something went wrong. Try again in a moment.');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const headline = useMemo(() => {
    if (meta.mode === 'api' && results.length) {
      const activeIntegrations = meta.providers?.succeeded?.length ?? 0;
      return `Live prices captured from ${activeIntegrations} retailer integration${
        activeIntegrations === 1 ? '' : 's'
      }.`;
    }

    if (meta.mode === 'api-fallback') {
      return 'Live integrations were queried but returned no matches; showing demo data.';
    }

    if (meta.mode === 'mock') {
      return 'Demo data is shown until you configure API integrations.';
    }

    if (!results.length) {
      return 'Compare prices across top retailers in seconds.';
    }

    return `Showing snapshot from ${results.length} retailers.`;
  }, [meta, results.length]);

  return (
    <div className="app-shell">
      <header className="app-hero">
        <div className="badge">ShopSmart (template)</div>
        <h1>Find the best deal before you click buy.</h1>
        <p>
          Search once to see prices, shipping costs, and delivery estimates from the top U.S.
          retailers. Plug your real APIs into this starter to go live in minutes.
        </p>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for laptops, sneakers, coffee makers..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit" disabled={isSearching}>
            {isSearching ? 'Searching…' : 'Compare prices'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', color: '#475569' }}>{headline}</p>
        {error && <p style={{ color: '#dc2626', marginTop: '1rem' }}>{error}</p>}
      </header>

      <IntegrationStatus meta={meta} />

      {results.length === 0 && !isSearching ? (
        <div className="card empty-state">
          Start with a popular product like <strong>Apple AirPods Pro</strong> or{' '}
          <strong>Samsung Galaxy S24</strong> to see the comparison layout.
        </div>
      ) : null}

      {results.length > 0 ? (
        <div className="app-grid">
          <Highlights results={results} />
          <PriceTable results={results} />
        </div>
      ) : null}
    </div>
  );
}
