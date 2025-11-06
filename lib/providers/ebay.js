import axios from 'axios';

const EBAY_BROWSE_AUTH_TOKEN = process.env.EBAY_BROWSE_AUTH_TOKEN ?? '';

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeItem = (item) => ({
  retailer: 'eBay',
  title: item.title,
  price: toNumber(item.price?.value),
  listPrice: toNumber(item.price?.value),
  shipping: toNumber(item.shippingOptions?.[0]?.shippingCost?.value),
  availability: item.availabilityStatus ?? 'Check availability',
  deliveryEstimate: item.shippingOptions?.[0]?.shipToLocationEstimatedDeliveryTime ?? null,
  rating: null,
  url: item.itemWebUrl,
  image: item.image?.imageUrl ?? null,
});

export const ebayProvider = {
  id: 'ebay',
  name: 'eBay',
  isConfigured: () => Boolean(EBAY_BROWSE_AUTH_TOKEN),
  getDisabledReason: () =>
    'Set EBAY_BROWSE_AUTH_TOKEN with an OAuth user access token. See https://developer.ebay.com/api-docs/static/oauth-auth-code-grant.html',
  async search(query) {
    const response = await axios.get('https://api.ebay.com/buy/browse/v1/item_summary/search', {
      params: {
        q: query,
        limit: 6,
        sort: 'price',
      },
      headers: {
        Authorization: `Bearer ${EBAY_BROWSE_AUTH_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    const items = response.data?.itemSummaries ?? [];
    return items.map(normalizeItem).filter((item) => item.price !== null && item.url);
  },
};
