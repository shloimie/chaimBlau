import { NextResponse } from 'next/server';
import { providers } from '@/lib/providers';

const buildInactiveProviders = () =>
  providers
    .filter((provider) => !provider.isConfigured())
    .map((provider) => ({
      id: provider.id,
      name: provider.name,
      reason: provider.getDisabledReason?.() ?? 'Missing required environment variables.',
    }));

const flattenResults = (fulfilled) =>
  fulfilled
    .map((entry) => {
      const [topResult] = entry.items;
      if (!topResult) {
        return null;
      }

      const normalizedPrice =
        typeof topResult.price === 'number' && Number.isFinite(topResult.price)
          ? topResult.price
          : null;

      if (normalizedPrice === null) {
        return null;
      }

      return {
        ...topResult,
        price: normalizedPrice,
        retailer: entry.provider.name,
        providerId: entry.provider.id,
      };
    })
    .filter(Boolean);

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') ?? '').trim();

  if (!query) {
    return NextResponse.json({ error: 'Missing `q` query parameter.' }, { status: 400 });
  }

  const activeProviders = providers.filter((provider) => provider.isConfigured());
  const inactiveProviders = buildInactiveProviders();

  if (activeProviders.length === 0) {
    return NextResponse.json(
      {
        query,
        results: [],
        providers: {
          succeeded: [],
          failed: [],
          inactive: inactiveProviders,
        },
        generatedAt: new Date().toISOString(),
        note: 'No retailer integrations are configured yet. Refer to the README for setup steps.',
      },
      { status: 200 },
    );
  }

  const settledResponses = await Promise.all(
    activeProviders.map(async (provider) => {
      try {
        const items = await provider.search(query);
        return {
          status: 'fulfilled',
          provider,
          items,
        };
      } catch (error) {
        console.error(`[provider:${provider.id}]`, error);
        return {
          status: 'rejected',
          provider,
          error,
        };
      }
    }),
  );

  const fulfilled = settledResponses.filter((entry) => entry.status === 'fulfilled');
  const failed = settledResponses.filter((entry) => entry.status === 'rejected');

  const providerSummaries = fulfilled.map((entry) => ({
    id: entry.provider.id,
    name: entry.provider.name,
    itemCount: entry.items.length,
  }));

  const collapsedResults = flattenResults(fulfilled);

  return NextResponse.json(
    {
      query,
      results: collapsedResults,
      providers: {
        succeeded: providerSummaries,
        failed: failed.map((entry) => ({
          id: entry.provider.id,
          name: entry.provider.name,
          error: entry.error?.message ?? 'Unknown error',
        })),
        inactive: inactiveProviders,
      },
      generatedAt: new Date().toISOString(),
    },
    { status: 200 },
  );
}
