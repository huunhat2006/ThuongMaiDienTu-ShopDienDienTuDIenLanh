export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
  },
  USERS: {
    ME: '/users/me',
    ADDRESSES: '/users/me/addresses',
    ADDRESS_DETAIL: (id) => `/users/me/addresses/${id}`,
    SET_DEFAULT_ADDRESS: (id) => `/users/me/addresses/${id}/default`,
  },
  CATALOG: {
    CATEGORIES: '/categories',
    BRANDS: '/brands',
    PRODUCTS: '/products',
    PRODUCT_DETAIL: (slug) => `/products/${slug}`,
  },
  CART: {
    BASE: '/cart',
    ITEMS: '/cart/items',
    ITEM: (itemId) => `/cart/items/${itemId}`,
  },
  VOUCHERS: {
    VALIDATE: '/vouchers/validate',
  },
  ORDERS: {
    BASE: '/orders',
    DETAIL: (orderCode) => `/orders/${orderCode}`,
    CANCEL: (orderCode) => `/orders/${orderCode}/cancel`,
  },
  REVIEWS: {
    BY_PRODUCT: (productId) => `/products/${productId}/reviews`,
    CREATE: '/reviews',
  },
};
