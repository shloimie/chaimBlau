export const targetProvider = {
  id: 'target',
  name: 'Target',
  isConfigured: () => false,
  getDisabledReason: () =>
    'Target does not expose a public pricing API. Integrate via partner feeds or approved affiliates.',
  async search() {
    return [];
  },
};
