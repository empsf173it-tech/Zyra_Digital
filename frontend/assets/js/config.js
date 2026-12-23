/**
 * ZYRA Frontend Configuration
 * Switch DEMO_MODE to false once your backend + database credentials are configured.
 */
window.ZYRA_CONFIG = {
  APP_NAME: 'ZYRA',
  DEMO_MODE: true,
  API_BASE_URL: 'http://localhost:5000/api',
  CURRENCY_SYMBOL: '$',
  TAX_RATE: 0.08,
  CUSTOM_AD_PRICE: 19,
  STORAGE_KEYS: {
    CART: 'zyra_cart_v1',
    DRAFTS: 'zyra_drafts_v1',
    USER: 'zyra_user_v1',
    ORDERS: 'zyra_orders_v1',
    INQUIRIES: 'zyra_inquiries_v1',
    NEWSLETTER: 'zyra_newsletter_v1',
  },
};
