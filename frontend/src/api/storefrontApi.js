import api from './axiosClient.js';
import { ENDPOINTS } from './endpoints.js';

const { AUTH, USERS, CATALOG, CART, VOUCHERS, ORDERS, REVIEWS } = ENDPOINTS;

export const storefrontApi = {
  login: credentials => api.post(AUTH.LOGIN, credentials),
  register: payload => api.post(AUTH.REGISTER, payload),
  getCategories: () => api.get(CATALOG.CATEGORIES),
  getBrands: () => api.get(CATALOG.BRANDS),
  getProducts: params => api.get(CATALOG.PRODUCTS, { params }),
  getProductDetail: slug => api.get(CATALOG.PRODUCT_DETAIL(slug)),
  getCart: () => api.get(CART.BASE),
  addToCart: payload => api.post(CART.ITEMS, payload),
  updateCartItem: (id, quantity) => api.put(CART.ITEM(id), { quantity }),
  removeCartItem: id => api.delete(CART.ITEM(id)),
  validateVoucher: payload => api.post(VOUCHERS.VALIDATE, payload),
  getProfile: () => api.get(USERS.ME),
  updateProfile: payload => api.put(USERS.ME, payload),
  getAddresses: () => api.get(USERS.ADDRESSES),
  saveAddress: address => address.id ? api.put(USERS.ADDRESS_DETAIL(address.id), address) : api.post(USERS.ADDRESSES, address),
  deleteAddress: id => api.delete(USERS.ADDRESS_DETAIL(id)),
  setDefaultAddress: id => api.put(USERS.SET_DEFAULT_ADDRESS(id)),
  createOrder: ({ addressId, items, voucherCode, paymentMethod }) => api.post(ORDERS.BASE, {
    addressId, voucherCode, paymentMethod,
    items: items.map(({ variantId, quantity, unitPrice }) => ({ variantId, quantity, unitPrice })),
  }, { timeout: 20000 }),
  getOrders: () => api.get(ORDERS.BASE),
  getOrder: code => api.get(ORDERS.DETAIL(encodeURIComponent(code))),
  cancelOrder: code => api.post(ORDERS.CANCEL(code)),
  submitReview: ({ orderCode, productId, rating, comment }) => api.post(REVIEWS.CREATE, { orderCode, productId, rating, comment }),
};
