export const envConfig = {
  server: {
    baseUrl: (process.env as any)['NG_APP_API_URL'],
    apiVersion: 'v1',
  },
  keys: {
    googleSiteKey: (process.env as any)['NG_APP_GOOGLE_SITE_KEY'],
    recaptchaSiteKey: (process.env as any)['NG_APP_RECAPTCHA_SITE_KEY'],
    emailPublicKey: (process.env as any)['NG_APP_EMAIL_PUBLIC_KEY'],
  },
};

if (!envConfig.server.baseUrl) {
  console.error('CRITICAL: NG_APP_API_URL is missing in .env file!');
}
