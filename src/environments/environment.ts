export const environment = {
  production: true,
  footballDataBaseUrl: 'https://api.football-data.org/v4',
  /** Inject via CI / secrets for production builds — empty disables authenticated calls. */
  footballDataApiToken: '',
};
