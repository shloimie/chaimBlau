import axios from 'axios';

const API_KEY = process.env.BESTBUY_API_KEY ?? '';

const normalizeItem = (item) => ({
  retailer: 'Best Buy',
  title: item.name,
  price:
    typeof item.salePrice === 'number'
      ? item.salePrice
      : typeof item.regularPrice === 'number'
      ? item.regularPrice
      : null,
  listPrice: typeof item.regularPrice === 'number' ? item.regularPrice : null,
  shipping: null,
  availability: item.onlineAvailability ? 'In stock online' : 'Check availability',
  deliveryEstimate: null,
  rating:
    typeof item.customerReviewAverage === 'number'
      ? item.customerReviewAverage
      : item.customerReviewAverage
      ? Number(item.customerReviewAverage)
      : null,
  url: item.addToCartUrl ?? `https://www.bestbuy.com/site/${item.sku}.p`,
  image: item.thumbnailImage ?? null,
});

export const bestBuyProvider = {
  id: 'bestbuy',
  name: 'Best Buy',
  isConfigured: () => Boolean(API_KEY),
  getDisabledReason: () =>
    'Set BESTBUY_API_KEY from https://bestbuyapis.github.io/api-documentation/#authentication',
  async search(query) {
    const endpoint = `https://api.bestbuy.com/v1/products((search=${encodeURIComponent(
      query,
    )}))`;
    const response = await axios.get(endpoint, {
      params: {
        apiKey: API_KEY,
        format: 'json',
        show: [
          'sku',
          'name',
          'regularPrice',
          'salePrice',
          'thumbnailImage',
          'customerReviewAverage',
          'onlineAvailability',
          'addToCartUrl',
        ].join(','),
        sort: 'salePrice.asc',
        pageSize: 6,
      },
    });

    const items = response.data?.products ?? [];
    return items.map(normalizeItem).filter((item) => item.price !== null);
  },
};
