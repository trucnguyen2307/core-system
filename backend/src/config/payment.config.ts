import { registerAs } from '@nestjs/config';

export default registerAs('payment', () => ({
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_KEY,
    secret: process.env.PAYPAL_SECRET_KEY,
  },
}));
