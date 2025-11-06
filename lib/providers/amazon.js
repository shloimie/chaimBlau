export const amazonProvider = {
  id: 'amazon',
  name: 'Amazon',
  isConfigured: () => false,
  getDisabledReason: () =>
    'Manual integration required. Amazon Product Advertising API v5 needs signed requests. See https://webservices.amazon.com/paapi5/documentation/quick-start/using-sdk.html',
  async search() {
    return [];
  },
};
