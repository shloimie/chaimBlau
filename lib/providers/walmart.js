export const walmartProvider = {
  id: 'walmart',
  name: 'Walmart',
  isConfigured: () => false,
  getDisabledReason: () =>
    'Sign up for Walmart APIs at https://developer.walmart.com/ and implement OAuth client credentials.',
  async search() {
    return [];
  },
};
