import api from './axiosClient.js';
import { ENDPOINTS } from './endpoints.js';

const paths = ENDPOINTS.ADMIN;
const aiOptions = { timeout: 45000 };

export const adminApi = {
  getDashboardStats: (range = '30d') => api.get(paths.DASHBOARD, { params: { range } }),
  getCategories: () => api.get(paths.CATEGORIES),
  createCategory: payload => api.post(paths.CATEGORIES, payload),
  updateCategory: (id, payload) => api.put(paths.CATEGORY_DETAIL(id), payload),
  deleteCategory: id => api.delete(paths.CATEGORY_DETAIL(id)),
  getBrands: () => api.get(paths.BRANDS),
  createBrand: payload => api.post(paths.BRANDS, payload),
  updateBrand: (id, payload) => api.put(paths.BRAND_DETAIL(id), payload),
  deleteBrand: id => api.delete(paths.BRAND_DETAIL(id)),
  getProducts: params => api.get(paths.PRODUCTS, { params }),
  getProductById: id => api.get(paths.PRODUCT_DETAIL(id)),
  saveProduct: (id, payload) => id ? api.put(paths.PRODUCT_DETAIL(id), payload) : api.post(paths.PRODUCTS, payload),
  updateProductStatus: (id, status) => api.patch(paths.PRODUCT_STATUS(id), { status }),
  generateAiDescription: payload => api.post(paths.AI_GENERATE_DESCRIPTION, payload, aiOptions),
  regenerateAiField: payload => api.post(paths.AI_REGENERATE_FIELD, payload, aiOptions),
  getOrders: params => api.get(paths.ORDERS, { params }),
  updateOrderStatus: (orderCode, orderStatus) => api.patch(paths.ORDER_STATUS(orderCode), { orderStatus }),
  getVouchers: () => api.get(paths.VOUCHERS),
  saveVoucher: (id, payload) => id ? api.put(paths.VOUCHER_DETAIL(id), payload) : api.post(paths.VOUCHERS, payload),
  deleteVoucher: id => api.delete(paths.VOUCHER_DETAIL(id)),
  getReviews: () => api.get(paths.REVIEWS),
  toggleReviewVisibility: (id, isVisible) => api.patch(paths.REVIEW_VISIBILITY(id), { isVisible }),
  getAiSummaries: () => api.get(paths.REVIEWS + '/summaries'),
  refreshAiReviewSummary: id => api.post(paths.REVIEW_AI_REFRESH(id), {}, aiOptions),
};
