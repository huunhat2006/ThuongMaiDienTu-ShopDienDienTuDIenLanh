import axiosClient from './axiosClient.js';
import { ENDPOINTS } from './endpoints.js';
import { createMockJwt } from '../utils/jwt.js';
import {
  BRANDS,
  CATEGORIES,
  MOCK_ADDRESSES,
  MOCK_AI_SUMMARIES,
  MOCK_INITIAL_ORDERS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  MOCK_USER,
  MOCK_VOUCHERS,
} from '../data/mockData.js';

const STORAGE_KEYS = {
  CART: 'shopmini_mock_cart',
  ADDRESSES: 'shopmini_mock_addresses',
  ORDERS: 'shopmini_mock_orders',
  REVIEWS: 'shopmini_mock_reviews',
  USER: 'auth_user',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

async function withMockFallback(apiCall, mockFn) {
  try {
    const res = await apiCall();
    return res?.data !== undefined ? res.data : res;
  } catch (err) {
    if (err?.isNetworkError || err?.status >= 500 || err?.status === 404) {
      return mockFn();
    }
    throw err;
  }
}

function getMinPrice(product) {
  return Math.min(...product.variants.map((v) => v.salePrice));
}

function findVariantById(variantId) {
  for (const product of MOCK_PRODUCTS) {
    const found = product.variants.find((v) => v.id === Number(variantId));
    if (found) return { product, variant: found };
  }
  return null;
}

export const storefrontApi = {
  async login({ email, password }) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.AUTH.LOGIN, { email, password }),
      () => {
        if (!email || !password || password.length < 4) {
          throw { code: 'UNAUTHORIZED', message: 'Email hoặc mật khẩu không chính xác.' };
        }
        const normalizedEmail = email.trim().toLowerCase();
        const isAdminEmail = normalizedEmail === 'admin@shopmini.vn';
        const savedUser = readStorage(STORAGE_KEYS.USER, null);
        const user =
          savedUser && savedUser.email === normalizedEmail
            ? savedUser
            : isAdminEmail
            ? {
                id: 1,
                email: normalizedEmail,
                fullName: 'Quản Trị Viên ShopMini',
                phone: '0901000001',
                role: 'ADMIN',
              }
            : {
                ...MOCK_USER,
                email: normalizedEmail,
                role: 'CUSTOMER',
                fullName:
                  normalizedEmail === MOCK_USER.email
                    ? MOCK_USER.fullName
                    : normalizedEmail.split('@')[0],
              };
        const accessToken = createMockJwt({
          sub: String(user.id),
          email: user.email,
          role: user.role,
          exp: Math.floor(Date.now() / 1000) + 3600,
        });
        return {
          user,
          accessToken,
          refreshToken: 'mock-jwt-refresh-token',
        };
      }
    );
  },

  async register({ fullName, email, phone, password }) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.AUTH.REGISTER, { fullName, email, phone, password }),
      () => {
        const normalizedEmail = email.trim().toLowerCase();
        const user = { id: Date.now(), fullName, email: normalizedEmail, phone, role: 'CUSTOMER' };
        const accessToken = createMockJwt({
          sub: String(user.id),
          email: user.email,
          role: user.role,
          exp: Math.floor(Date.now() / 1000) + 3600,
        });
        writeStorage(STORAGE_KEYS.USER, user);
        return {
          user,
          accessToken,
          refreshToken: 'mock-jwt-refresh-token',
        };
      }
    );
  },

  async getCategories() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.CATALOG.CATEGORIES),
      () => CATEGORIES
    );
  },

  async getBrands() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.CATALOG.BRANDS),
      () => BRANDS
    );
  },

  async getProducts(params = {}) {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.CATALOG.PRODUCTS, { params }),
      () => {
        let items = [...MOCK_PRODUCTS];
        const {
          keyword = '',
          categoryId,
          brandIds = [],
          minPrice,
          maxPrice,
          inverter,
          powerHp,
          capacityRange,
          screenInch,
          gasType,
          powerWattsRange,
          sort = 'relevant',
          page = 1,
          size = 12,
        } = params;

        if (keyword.trim()) {
          const q = keyword.trim().toLowerCase();
          items = items.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.brandName.toLowerCase().includes(q) ||
              p.categoryName.toLowerCase().includes(q) ||
              p.shortDescription.toLowerCase().includes(q)
          );
        }

        if (categoryId) {
          items = items.filter((p) => p.categoryId === Number(categoryId));
        }

        if (Array.isArray(brandIds) && brandIds.length > 0) {
          const idSet = new Set(brandIds.map(Number));
          items = items.filter((p) => idSet.has(p.brandId));
        }

        if (minPrice !== undefined && minPrice !== '') {
          items = items.filter((p) => p.variants.some((v) => v.salePrice >= Number(minPrice)));
        }
        if (maxPrice !== undefined && maxPrice !== '') {
          items = items.filter((p) => p.variants.some((v) => v.salePrice <= Number(maxPrice)));
        }

        if (inverter === true || inverter === 'true') {
          items = items.filter((p) => Boolean(p.specs?.inverter));
        }

        if (gasType) {
          items = items.filter((p) => p.specs?.gas_type === gasType);
        }

        if (powerHp) {
          items = items.filter((p) => p.variants.some((v) => v.attributes?.power_hp === powerHp));
        }

        if (screenInch) {
          if (screenInch === '65+') {
            items = items.filter((p) => p.variants.some((v) => Number(v.attributes?.screen_inch) >= 65));
          } else {
            items = items.filter((p) =>
              p.variants.some((v) => Number(v.attributes?.screen_inch) === Number(screenInch))
            );
          }
        }

        if (capacityRange) {
          items = items.filter((p) =>
            p.variants.some((v) => {
              const cap = Number(v.attributes?.capacity_liters || 0);
              if (!cap) return false;
              if (capacityRange === 'lt250') return cap < 250;
              if (capacityRange === '250-400') return cap >= 250 && cap <= 400;
              if (capacityRange === 'gt400') return cap > 400;
              return true;
            })
          );
        }

        if (powerWattsRange) {
          items = items.filter((p) => {
            const w = Number(p.specs?.power_watts || 0);
            if (powerWattsRange === 'lt500') return w > 0 && w < 500;
            if (powerWattsRange === '500-1500') return w >= 500 && w <= 1500;
            if (powerWattsRange === 'gt1500') return w > 1500;
            return true;
          });
        }

        if (sort === 'price_asc') {
          items.sort((a, b) => getMinPrice(a) - getMinPrice(b));
        } else if (sort === 'price_desc') {
          items.sort((a, b) => getMinPrice(b) - getMinPrice(a));
        } else if (sort === 'bestseller') {
          items.sort((a, b) => b.soldCount - a.soldCount);
        } else if (sort === 'newest') {
          items.sort((a, b) => b.id - a.id);
        }

        const totalElements = items.length;
        const totalPages = Math.max(1, Math.ceil(totalElements / size));
        const start = (page - 1) * size;
        return {
          items: items.slice(start, start + size),
          page,
          size,
          totalElements,
          totalPages,
        };
      }
    );
  },

  async getProductDetail(slug) {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.CATALOG.PRODUCT_DETAIL(slug)),
      () => {
        const product = MOCK_PRODUCTS.find((p) => p.slug === slug) || MOCK_PRODUCTS[0];
        const storedReviews = readStorage(STORAGE_KEYS.REVIEWS, {});
        const reviews = storedReviews[product.id] || MOCK_REVIEWS[product.id] || [
          {
            id: 101,
            userName: 'Phạm Hoàng Nam',
            rating: 5,
            variantName: product.variants[0]?.variantName,
            comment: 'Sản phẩm chính hãng, giao lắp nhanh chóng, vận hành ổn định và rất tiết kiệm điện.',
            createdAt: '2026-11-28T08:00:00Z',
          },
          {
            id: 102,
            userName: 'Ngô Lan Anh',
            rating: 5,
            variantName: product.variants[0]?.variantName,
            comment: 'Chất lượng hoàn thiện tốt, đóng gói cẩn thận, nhân viên tư vấn đúng thông số.',
            createdAt: '2026-12-02T16:10:00Z',
          },
          {
            id: 103,
            userName: 'Vũ Quốc Huy',
            rating: 4,
            variantName: product.variants[0]?.variantName,
            comment: 'Dùng êm, giá khuyến mãi hợp lý so với cửa hàng điện máy truyền thống.',
            createdAt: '2026-12-04T11:30:00Z',
          },
        ];

        const aiReviewSummary = MOCK_AI_SUMMARIES[product.id] || {
          aiSummaryAvailable: reviews.length >= 3,
          totalReviewsAnalyzed: reviews.length,
          positivePercent: 85,
          neutralPercent: 10,
          negativePercent: 5,
          overallSentiment: 'RẤT TÍCH CỰC',
          pros: [
            'Hoạt động ổn định, đúng thông số kỹ thuật công bố',
            'Giao hàng nhanh, hỗ trợ lắp đặt tận nơi chuyên nghiệp',
          ],
          cons: ['Mức giá vào đợt cao điểm ít biến động thêm'],
          summaryText: `Khách hàng đánh giá tích cực về ${product.name} nhờ độ bền, hiệu năng ổn định và dịch vụ giao lắp chính hãng.`,
        };

        return { product, aiReviewSummary, reviews };
      }
    );
  },

  async getCart() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.CART.BASE),
      () => {
        const items = readStorage(STORAGE_KEYS.CART, []);
        return { items };
      }
    );
  },

  async addToCart({ variantId, quantity }) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.CART.ITEMS, { variantId, quantity }),
      () => {
        const found = findVariantById(variantId);
        if (!found) throw { code: 'NOT_FOUND', message: 'Không tìm thấy biến thể SKU.' };
        const { product, variant } = found;
        const items = readStorage(STORAGE_KEYS.CART, []);
        const existingIndex = items.findIndex((i) => i.variantId === variant.id);
        const currentQty = existingIndex >= 0 ? items[existingIndex].quantity : 0;
        const nextQty = currentQty + quantity;
        if (nextQty > variant.stockQuantity) {
          throw {
            code: 'INSUFFICIENT_STOCK',
            message: `Tồn kho tối đa chỉ còn ${variant.stockQuantity} sản phẩm.`,
          };
        }
        if (existingIndex >= 0) {
          items[existingIndex].quantity = nextQty;
        } else {
          items.push({
            id: Date.now(),
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            brandName: product.brandName,
            categoryId: product.categoryId,
            variantId: variant.id,
            skuCode: variant.skuCode,
            variantName: variant.variantName,
            unitPrice: variant.salePrice,
            originalPrice: variant.originalPrice,
            stockQuantity: variant.stockQuantity,
            quantity,
            image: product.images[0],
            priceChanged: false,
          });
        }
        writeStorage(STORAGE_KEYS.CART, items);
        return { items };
      }
    );
  },

  async updateCartItem(itemId, quantity) {
    return withMockFallback(
      () => axiosClient.put(ENDPOINTS.CART.ITEM(itemId), { quantity }),
      () => {
        const items = readStorage(STORAGE_KEYS.CART, []);
        const target = items.find((i) => i.id === Number(itemId));
        if (!target) throw { code: 'NOT_FOUND', message: 'Sản phẩm không có trong giỏ.' };
        if (quantity > target.stockQuantity) {
          throw {
            code: 'INSUFFICIENT_STOCK',
            message: `Số lượng tối đa hiện có là ${target.stockQuantity}.`,
          };
        }
        target.quantity = Math.max(1, quantity);
        writeStorage(STORAGE_KEYS.CART, items);
        return { items };
      }
    );
  },

  async removeCartItem(itemId) {
    return withMockFallback(
      () => axiosClient.delete(ENDPOINTS.CART.ITEM(itemId)),
      () => {
        const items = readStorage(STORAGE_KEYS.CART, []).filter((i) => i.id !== Number(itemId));
        writeStorage(STORAGE_KEYS.CART, items);
        return { items };
      }
    );
  },

  async validateVoucher({ code, subtotalAmount }) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.VOUCHERS.VALIDATE, { code, subtotalAmount }),
      () => {
        const normalized = (code || '').trim().toUpperCase();
        const voucher = MOCK_VOUCHERS.find((v) => v.code === normalized);
        if (!voucher) {
          throw { code: 'BAD_REQUEST', message: 'Mã giảm giá không tồn tại hoặc đã hết hạn.' };
        }
        if (subtotalAmount < voucher.minOrderValue) {
          throw {
            code: 'BAD_REQUEST',
            message: `Đơn hàng tối thiểu từ ${voucher.minOrderValue.toLocaleString('vi-VN')}₫ mới áp dụng được mã này.`,
          };
        }
        let discountAmount =
          voucher.discountType === 'PERCENT'
            ? (subtotalAmount * voucher.discountValue) / 100
            : voucher.discountValue;
        if (voucher.maxDiscountAmount) {
          discountAmount = Math.min(discountAmount, voucher.maxDiscountAmount);
        }
        discountAmount = Math.min(discountAmount, subtotalAmount);
        return {
          code: voucher.code,
          discountAmount,
          finalAmount: subtotalAmount - discountAmount,
        };
      }
    );
  },

  async getProfile() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.USERS.ME),
      () => readStorage(STORAGE_KEYS.USER, MOCK_USER)
    );
  },

  async updateProfile(payload) {
    return withMockFallback(
      () => axiosClient.put(ENDPOINTS.USERS.ME, payload),
      () => {
        const current = readStorage(STORAGE_KEYS.USER, MOCK_USER);
        const updated = { ...current, ...payload };
        writeStorage(STORAGE_KEYS.USER, updated);
        return updated;
      }
    );
  },

  async getAddresses() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.USERS.ADDRESSES),
      () => readStorage(STORAGE_KEYS.ADDRESSES, MOCK_ADDRESSES)
    );
  },

  async saveAddress(address) {
    return withMockFallback(
      () =>
        address.id
          ? axiosClient.put(ENDPOINTS.USERS.ADDRESS_DETAIL(address.id), address)
          : axiosClient.post(ENDPOINTS.USERS.ADDRESSES, address),
      () => {
        let list = readStorage(STORAGE_KEYS.ADDRESSES, MOCK_ADDRESSES);
        if (!address.id && list.length >= 5) {
          throw { code: 'BAD_REQUEST', message: 'Mỗi tài khoản chỉ được lưu tối đa 5 địa chỉ nhận hàng.' };
        }
        if (address.isDefault || list.length === 0) {
          list = list.map((a) => ({ ...a, isDefault: false }));
        }
        if (address.id) {
          list = list.map((a) => (a.id === address.id ? { ...a, ...address } : a));
        } else {
          list.push({ ...address, id: Date.now(), isDefault: Boolean(address.isDefault || list.length === 0) });
        }
        writeStorage(STORAGE_KEYS.ADDRESSES, list);
        return list;
      }
    );
  },

  async deleteAddress(id) {
    return withMockFallback(
      () => axiosClient.delete(ENDPOINTS.USERS.ADDRESS_DETAIL(id)),
      () => {
        let list = readStorage(STORAGE_KEYS.ADDRESSES, MOCK_ADDRESSES).filter((a) => a.id !== id);
        if (list.length > 0 && !list.some((a) => a.isDefault)) {
          list[0].isDefault = true;
        }
        writeStorage(STORAGE_KEYS.ADDRESSES, list);
        return list;
      }
    );
  },

  async setDefaultAddress(id) {
    return withMockFallback(
      () => axiosClient.put(ENDPOINTS.USERS.SET_DEFAULT_ADDRESS(id)),
      () => {
        const list = readStorage(STORAGE_KEYS.ADDRESSES, MOCK_ADDRESSES).map((a) => ({
          ...a,
          isDefault: a.id === id,
        }));
        writeStorage(STORAGE_KEYS.ADDRESSES, list);
        return list;
      }
    );
  },

  async createOrder({ addressSnapshot, items, voucherCode, discountAmount = 0, paymentMethod }) {
    return withMockFallback(
      () =>
        axiosClient.post(ENDPOINTS.ORDERS.BASE, {
          shippingAddressSnapshot: addressSnapshot,
          items,
          voucherCode,
          paymentMethod,
        }),
      () => {
        const subtotalAmount = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
        const totalAmount = Math.max(0, subtotalAmount - discountAmount);
        const orderCode = 'ORD-2026-' + String(Math.floor(1000 + Math.random() * 9000));
        const isCod = paymentMethod === 'COD';
        const newOrder = {
          orderCode,
          createdAt: new Date().toISOString(),
          orderStatus: isCod ? 'PENDING_CONFIRMATION' : 'PENDING_PAYMENT',
          paymentMethod,
          paymentStatus: 'UNPAID',
          subtotalAmount,
          discountAmount,
          totalAmount,
          shippingAddressSnapshot: addressSnapshot,
          items: items.map((it) => ({
            productId: it.productId,
            variantId: it.variantId,
            productNameSnapshot: it.productName,
            variantNameSnapshot: it.variantName,
            categoryId: it.categoryId,
            brandName: it.brandName,
            unitPrice: it.unitPrice,
            quantity: it.quantity,
            reviewed: false,
          })),
        };
        const orders = readStorage(STORAGE_KEYS.ORDERS, MOCK_INITIAL_ORDERS);
        orders.unshift(newOrder);
        writeStorage(STORAGE_KEYS.ORDERS, orders);

        const orderedVariantIds = new Set(items.map((i) => i.variantId));
        const remainingCart = readStorage(STORAGE_KEYS.CART, []).filter(
          (c) => !orderedVariantIds.has(c.variantId)
        );
        writeStorage(STORAGE_KEYS.CART, remainingCart);

        return {
          order: newOrder,
          paymentUrl: isCod ? null : `SANDBOX_${paymentMethod}`,
        };
      }
    );
  },

  async completeMockSandboxPayment(orderCode, success) {
    const orders = readStorage(STORAGE_KEYS.ORDERS, MOCK_INITIAL_ORDERS).map((ord) => {
      if (ord.orderCode !== orderCode) return ord;
      return {
        ...ord,
        orderStatus: success ? 'CONFIRMED' : 'CANCELLED',
        paymentStatus: success ? 'PAID' : 'UNPAID',
      };
    });
    writeStorage(STORAGE_KEYS.ORDERS, orders);
    return orders.find((o) => o.orderCode === orderCode);
  },

  async getOrders() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ORDERS.BASE),
      () => readStorage(STORAGE_KEYS.ORDERS, MOCK_INITIAL_ORDERS)
    );
  },

  async cancelOrder(orderCode) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.ORDERS.CANCEL(orderCode)),
      () => {
        const orders = readStorage(STORAGE_KEYS.ORDERS, MOCK_INITIAL_ORDERS).map((ord) =>
          ord.orderCode === orderCode &&
          ['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(ord.orderStatus)
            ? { ...ord, orderStatus: 'CANCELLED' }
            : ord
        );
        writeStorage(STORAGE_KEYS.ORDERS, orders);
        return orders.find((o) => o.orderCode === orderCode);
      }
    );
  },

  async submitReview({ orderCode, productId, variantName, rating, comment }) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.REVIEWS.CREATE, { orderCode, productId, rating, comment }),
      () => {
        const orders = readStorage(STORAGE_KEYS.ORDERS, MOCK_INITIAL_ORDERS).map((ord) => {
          if (ord.orderCode !== orderCode) return ord;
          return {
            ...ord,
            items: ord.items.map((it) =>
              it.productId === productId ? { ...it, reviewed: true } : it
            ),
          };
        });
        writeStorage(STORAGE_KEYS.ORDERS, orders);

        const storedReviews = readStorage(STORAGE_KEYS.REVIEWS, {});
        const currentList = storedReviews[productId] || MOCK_REVIEWS[productId] || [];
        const user = readStorage(STORAGE_KEYS.USER, MOCK_USER);
        storedReviews[productId] = [
          {
            id: Date.now(),
            userName: user.fullName || 'Khách hàng ShopMini',
            rating,
            variantName,
            comment,
            createdAt: new Date().toISOString(),
          },
          ...currentList,
        ];
        writeStorage(STORAGE_KEYS.REVIEWS, storedReviews);
        return { success: true };
      }
    );
  },
};
