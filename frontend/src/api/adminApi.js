import axiosClient from './axiosClient.js';
import { ENDPOINTS } from './endpoints.js';
import {
  BRANDS,
  CATEGORIES,
  MOCK_AI_SUMMARIES,
  MOCK_INITIAL_ORDERS,
  MOCK_PRODUCTS,
  MOCK_REVIEWS,
  MOCK_VOUCHERS,
} from '../data/mockData.js';
import { toSlug } from '../utils/slugify.js';
import { sanitizeProductHtml } from '../utils/sanitizeHtml.js';
import { buildProductIllustration } from '../utils/productIllustrations.js';

const ADMIN_STORAGE = {
  CATEGORIES: 'shopmini_admin_categories',
  BRANDS: 'shopmini_admin_brands',
  PRODUCTS: 'shopmini_admin_products',
  ORDERS: 'shopmini_mock_orders',
  VOUCHERS: 'shopmini_admin_vouchers',
  REVIEWS: 'shopmini_admin_reviews',
  AI_SUMMARIES: 'shopmini_admin_ai_summaries',
};

function readStore(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback to seed
  }
  const initial = typeof fallbackFactory === 'function' ? fallbackFactory() : fallbackFactory;
  writeStore(key, initial);
  return initial;
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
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

function seedAdminCategories() {
  return CATEGORIES.map((c) => ({ ...c, isActive: true }));
}

function seedAdminBrands() {
  return BRANDS.map((b) => ({ ...b, isActive: true, logoUrl: `/images/brands/${b.slug}.png` }));
}

function seedAdminProducts() {
  return MOCK_PRODUCTS.map((p) => ({
    ...p,
    status: 'ACTIVE',
  }));
}

function seedAdminVouchers() {
  return MOCK_VOUCHERS.map((v, idx) => ({
    id: idx + 1,
    code: v.code,
    discountType: v.discountType,
    discountValue: v.discountValue,
    maxDiscountAmount: v.maxDiscountAmount,
    minOrderValue: v.minOrderValue,
    usageLimit: idx === 0 ? 100 : 50,
    usedCount: idx === 0 ? 37 : 18,
    startDate: '2026-01-01T00:00',
    endDate: '2027-12-31T23:59',
    isActive: true,
  }));
}

function seedAdminReviews() {
  const list = [];
  const productMap = new Map(MOCK_PRODUCTS.map((p) => [p.id, p.name]));
  Object.entries(MOCK_REVIEWS).forEach(([pid, items]) => {
    items.forEach((r) => {
      list.push({
        ...r,
        productId: Number(pid),
        productName: productMap.get(Number(pid)) || `Sản phẩm #${pid}`,
        isVisible: true,
      });
    });
  });
  return list;
}

function seedAiSummaries() {
  return MOCK_PRODUCTS.slice(0, 6).map((p) => {
    const existing = MOCK_AI_SUMMARIES[p.id];
    if (existing && existing.aiSummaryAvailable !== false) {
      return {
        productId: p.id,
        productName: p.name,
        ...existing,
        lastUpdatedAt: '2026-12-08T10:30:00Z',
      };
    }
    return {
      productId: p.id,
      productName: p.name,
      aiSummaryAvailable: true,
      totalReviewsAnalyzed: p.reviewCount || 12,
      positivePercent: 84,
      neutralPercent: 10,
      negativePercent: 6,
      overallSentiment: 'RẤT TÍCH CỰC',
      pros: ['Hoạt động êm ái, tiết kiệm điện', 'Giao lắp nhanh chóng, đúng hẹn'],
      cons: ['Chưa có phản ánh nghiêm trọng'],
      summaryText: `Khách hàng đánh giá cao ${p.name} về độ bền, thiết kế hiện đại và hiệu suất ổn định.`,
      lastUpdatedAt: '2026-12-07T15:00:00Z',
    };
  });
}

const VALID_ORDER_TRANSITIONS = {
  PENDING_PAYMENT: ['CONFIRMED', 'CANCELLED'],
  PENDING: ['CONFIRMED', 'CANCELLED'],
  PENDING_CONFIRMATION: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPING'],
  SHIPPING: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  RETURNED: [],
};

export const adminApi = {
  async getDashboardStats() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.DASHBOARD),
      () => {
        const orders = readStore(ADMIN_STORAGE.ORDERS, () => MOCK_INITIAL_ORDERS);
        const products = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);
        const reviews = readStore(ADMIN_STORAGE.REVIEWS, seedAdminReviews);

        const completedRevenue = orders
          .filter((o) => o.orderStatus === 'COMPLETED')
          .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

        const pendingOrders = orders.filter((o) =>
          ['PENDING', 'PENDING_CONFIRMATION', 'PENDING_PAYMENT', 'CONFIRMED'].includes(o.orderStatus)
        );

        const lowStockVariants = [];
        products.forEach((p) => {
          (p.variants || []).forEach((v) => {
            if (Number(v.stockQuantity) <= 5) {
              lowStockVariants.push({
                productId: p.id,
                productName: p.name,
                variantId: v.id,
                skuCode: v.skuCode,
                variantName: v.variantName,
                stockQuantity: v.stockQuantity,
                salePrice: v.salePrice,
              });
            }
          });
        });

        return {
          kpis: {
            totalRevenue: completedRevenue,
            pendingOrdersCount: pendingOrders.length,
            lowStockCount: lowStockVariants.length,
            totalReviewsCount: reviews.length,
          },
          recentPendingOrders: pendingOrders.slice(0, 6),
          lowStockVariants: lowStockVariants.slice(0, 8),
        };
      }
    );
  },

  async getCategories() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.CATEGORIES),
      () => readStore(ADMIN_STORAGE.CATEGORIES, seedAdminCategories)
    );
  },

  async createCategory(payload) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.ADMIN.CATEGORIES, payload),
      () => {
        const list = readStore(ADMIN_STORAGE.CATEGORIES, seedAdminCategories);
        const next = {
          id: Date.now(),
          name: payload.name.trim(),
          slug: payload.slug?.trim() || toSlug(payload.name),
          parentId: payload.parentId || null,
          isActive: payload.isActive ?? true,
          count: 0,
        };
        list.push(next);
        writeStore(ADMIN_STORAGE.CATEGORIES, list);
        return next;
      }
    );
  },

  async updateCategory(id, payload) {
    return withMockFallback(
      () => axiosClient.put(ENDPOINTS.ADMIN.CATEGORY_DETAIL(id), payload),
      () => {
        const list = readStore(ADMIN_STORAGE.CATEGORIES, seedAdminCategories).map((c) =>
          c.id === Number(id)
            ? {
                ...c,
                ...payload,
                slug: payload.slug?.trim() || toSlug(payload.name || c.name),
              }
            : c
        );
        writeStore(ADMIN_STORAGE.CATEGORIES, list);
        return list.find((c) => c.id === Number(id));
      }
    );
  },

  async deleteCategory(id) {
    return withMockFallback(
      () => axiosClient.delete(ENDPOINTS.ADMIN.CATEGORY_DETAIL(id)),
      () => {
        const products = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);
        const linkedCount = products.filter((p) => Number(p.categoryId) === Number(id)).length;
        if (linkedCount > 0) {
          throw {
            status: 400,
            code: 'BAD_REQUEST',
            message: `Không thể xóa danh mục đang có ${linkedCount} sản phẩm liên kết. Vui lòng chuyển sang trạng thái Ẩn.`,
          };
        }
        const next = readStore(ADMIN_STORAGE.CATEGORIES, seedAdminCategories).filter(
          (c) => c.id !== Number(id)
        );
        writeStore(ADMIN_STORAGE.CATEGORIES, next);
        return { deleted: true };
      }
    );
  },

  async getBrands() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.BRANDS),
      () => readStore(ADMIN_STORAGE.BRANDS, seedAdminBrands)
    );
  },

  async createBrand(payload) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.ADMIN.BRANDS, payload),
      () => {
        const list = readStore(ADMIN_STORAGE.BRANDS, seedAdminBrands);
        const next = {
          id: Date.now(),
          name: payload.name.trim(),
          slug: payload.slug?.trim() || toSlug(payload.name),
          logoUrl: payload.logoUrl || '',
          isActive: payload.isActive ?? true,
        };
        list.push(next);
        writeStore(ADMIN_STORAGE.BRANDS, list);
        return next;
      }
    );
  },

  async updateBrand(id, payload) {
    return withMockFallback(
      () => axiosClient.put(ENDPOINTS.ADMIN.BRAND_DETAIL(id), payload),
      () => {
        const list = readStore(ADMIN_STORAGE.BRANDS, seedAdminBrands).map((b) =>
          b.id === Number(id)
            ? {
                ...b,
                ...payload,
                slug: payload.slug?.trim() || toSlug(payload.name || b.name),
              }
            : b
        );
        writeStore(ADMIN_STORAGE.BRANDS, list);
        return list.find((b) => b.id === Number(id));
      }
    );
  },

  async deleteBrand(id) {
    return withMockFallback(
      () => axiosClient.delete(ENDPOINTS.ADMIN.BRAND_DETAIL(id)),
      () => {
        const products = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);
        const linkedCount = products.filter((p) => Number(p.brandId) === Number(id)).length;
        if (linkedCount > 0) {
          throw {
            status: 400,
            code: 'BAD_REQUEST',
            message: `Không thể xóa thương hiệu đang có ${linkedCount} sản phẩm liên kết. Vui lòng chuyển sang trạng thái Ẩn.`,
          };
        }
        const next = readStore(ADMIN_STORAGE.BRANDS, seedAdminBrands).filter(
          (b) => b.id !== Number(id)
        );
        writeStore(ADMIN_STORAGE.BRANDS, next);
        return { deleted: true };
      }
    );
  },

  async getProducts(filters = {}) {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.PRODUCTS, { params: filters }),
      () => {
        let list = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);
        const { keyword = '', categoryId = '', brandId = '', status = '' } = filters;

        if (keyword.trim()) {
          const q = keyword.trim().toLowerCase();
          list = list.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              (p.variants || []).some((v) => v.skuCode.toLowerCase().includes(q))
          );
        }
        if (categoryId) {
          list = list.filter((p) => Number(p.categoryId) === Number(categoryId));
        }
        if (brandId) {
          list = list.filter((p) => Number(p.brandId) === Number(brandId));
        }
        if (status) {
          list = list.filter((p) => p.status === status);
        }
        return list;
      }
    );
  },

  async getProductById(id) {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.PRODUCT_DETAIL(id)),
      () => {
        const list = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);
        const found = list.find((p) => Number(p.id) === Number(id));
        if (!found) {
          throw { status: 404, code: 'NOT_FOUND', message: 'Không tìm thấy sản phẩm.' };
        }
        return found;
      }
    );
  },

  async saveProduct(id, payload) {
    return withMockFallback(
      () =>
        id
          ? axiosClient.put(ENDPOINTS.ADMIN.PRODUCT_DETAIL(id), payload)
          : axiosClient.post(ENDPOINTS.ADMIN.PRODUCTS, payload),
      () => {
        const categories = readStore(ADMIN_STORAGE.CATEGORIES, seedAdminCategories);
        const brands = readStore(ADMIN_STORAGE.BRANDS, seedAdminBrands);
        const list = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts);

        const cat = categories.find((c) => Number(c.id) === Number(payload.categoryId));
        const brand = brands.find((b) => Number(b.id) === Number(payload.brandId));
        const images =
          payload.images?.length > 0
            ? payload.images
            : [buildProductIllustration({ categoryId: payload.categoryId, brandName: brand?.name || 'ShopMini' })];

        if (id) {
          const updated = list.map((p) =>
            Number(p.id) === Number(id)
              ? {
                  ...p,
                  ...payload,
                  categoryName: cat?.name || p.categoryName,
                  brandName: brand?.name || p.brandName,
                  images,
                  detailedDescription: sanitizeProductHtml(payload.detailedDescription),
                }
              : p
          );
          writeStore(ADMIN_STORAGE.PRODUCTS, updated);
          return updated.find((p) => Number(p.id) === Number(id));
        }

        const created = {
          ...payload,
          id: Date.now(),
          slug: payload.slug?.trim() || toSlug(payload.name),
          categoryName: cat?.name || 'Khác',
          brandName: brand?.name || 'ShopMini',
          rating: 5.0,
          reviewCount: 0,
          soldCount: 0,
          images,
          detailedDescription: sanitizeProductHtml(payload.detailedDescription),
        };
        list.unshift(created);
        writeStore(ADMIN_STORAGE.PRODUCTS, list);
        return created;
      }
    );
  },

  async updateProductStatus(id, status) {
    return withMockFallback(
      () => axiosClient.patch(ENDPOINTS.ADMIN.PRODUCT_STATUS(id), { status }),
      () => {
        const list = readStore(ADMIN_STORAGE.PRODUCTS, seedAdminProducts).map((p) =>
          Number(p.id) === Number(id) ? { ...p, status } : p
        );
        writeStore(ADMIN_STORAGE.PRODUCTS, list);
        return list.find((p) => Number(p.id) === Number(id));
      }
    );
  },

  async generateAiDescription({ productName, categoryName, keywords, toneOfVoice, simulateFailure }) {
    if (simulateFailure) {
      await new Promise((r) => setTimeout(r, 700));
      throw {
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'Google Gemini API đang quá tải hoặc mất kết nối. Hệ thống đã mở chế độ nhập thủ công.',
      };
    }

    return withMockFallback(
      () =>
        axiosClient.post(
          ENDPOINTS.ADMIN.AI_GENERATE_DESCRIPTION,
          { productName, categoryName, keywords, toneOfVoice },
          { timeout: 15000 }
        ),
      async () => {
        await new Promise((r) => setTimeout(r, 850));
        const kwList = (keywords || 'Inverter, Tiết kiệm điện, Bảo hành chính hãng')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        const toneMap = {
          CHUYEN_NGHIEP: {
            prefix: 'Chuẩn Kỹ Thuật • Hiệu Suất Vượt Trội',
            lead: `${productName} được thiết kế tối ưu về thông số vận hành, kết hợp ${kwList.join(', ')}, mang lại độ bền linh kiện dài lâu và mức tiêu thụ điện tối thiểu.`,
            cta: 'Gia đình hoặc văn phòng yêu cầu độ ổn định kỹ thuật cao và tiết kiệm chi phí điện năng.',
          },
          THAN_THIEN: {
            prefix: 'Tiện Nghi & An Toàn Cho Gia Đình',
            lead: `${productName} mang đến trải nghiệm sử dụng êm ái, thân thiện với sức khỏe cả nhà nhờ ${kwList.join(', ')}.`,
            cta: 'Gia đình có trẻ nhỏ, người lớn tuổi cần không gian sinh hoạt thoải mái và an toàn.',
          },
          KICH_THICH_MUA: {
            prefix: 'Ưu Đãi Chính Hãng • Tiết Kiệm Điện Tối Đa',
            lead: `Sở hữu ngay ${productName} với loạt công nghệ nổi bật ${kwList.join(', ')} cùng chính sách bảo hành chính hãng và lắp đặt nhanh chóng.`,
            cta: 'Khách hàng săn deal điện máy chính hãng với hiệu năng/giá thành tốt nhất phân khúc.',
          },
        };

        const tone = toneMap[toneOfVoice] || toneMap.CHUYEN_NGHIEP;
        const cleanTitle = `${productName} Chính Hãng - ${kwList[0] || 'Tiết Kiệm Điện'}`.slice(0, 70);

        return {
          title_seo: cleanTitle,
          short_description: tone.lead,
          detailed_description_html: sanitizeProductHtml(
            `<h3>${tone.prefix}</h3><p>${tone.lead}</p><h3>Điểm nhấn công nghệ nổi bật</h3><ul>${kwList
              .map((k) => `<li><strong>${k}:</strong> Tối ưu hiệu quả vận hành thực tế trong phân khúc ${categoryName || 'điện máy'}.</li>`)
              .join('')}</ul><p>Sản phẩm phân phối chính hãng tại ShopMini kèm dịch vụ lắp đặt chuyên nghiệp và hậu mãi dài hạn.</p>`
          ),
          highlights:
            kwList.length >= 4
              ? kwList.slice(0, 6)
              : [
                  ...kwList,
                  'Vận hành êm ái, độ bền linh kiện tiêu chuẩn hãng',
                  'Tiết kiệm điện năng và thân thiện môi trường',
                  'Bảo hành chính hãng tận nơi, hỗ trợ kỹ thuật nhanh',
                ].slice(0, 5),
          suggested_tags: [
            productName.toLowerCase(),
            ...(categoryName ? [categoryName.toLowerCase()] : []),
            ...kwList.map((k) => k.toLowerCase()),
          ].slice(0, 6),
          target_audience: tone.cta,
        };
      }
    );
  },

  async regenerateAiField({
    productName,
    keywords,
    toneOfVoice,
    targetField,
    currentValue,
    extraInstruction,
    simulateFailure,
  }) {
    if (simulateFailure) {
      await new Promise((r) => setTimeout(r, 500));
      throw {
        status: 429,
        code: 'AI_BUSY',
        message: 'Hệ thống AI đang xử lý lưu lượng lớn, vui lòng thử lại sau 1 phút hoặc chỉnh tay.',
      };
    }

    return withMockFallback(
      () =>
        axiosClient.post(
          ENDPOINTS.ADMIN.AI_REGENERATE_FIELD,
          { productName, keywords, toneOfVoice, targetField, currentValue, extraInstruction },
          { timeout: 15000 }
        ),
      async () => {
        await new Promise((r) => setTimeout(r, 600));
        const hint = extraInstruction ? ` (${extraInstruction})` : '';
        const stamp = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

        if (targetField === 'title_seo') {
          return {
            field_name: 'title_seo',
            text_value: `${productName} Giá Tốt Chính Hãng${hint} [${stamp}]`.slice(0, 70),
          };
        }
        if (targetField === 'short_description') {
          return {
            field_name: 'short_description',
            text_value: `${productName} tích hợp ${keywords || 'công nghệ tiết kiệm điện'}, tối ưu trải nghiệm sử dụng bền bỉ và an toàn${hint}.`,
          };
        }
        if (targetField === 'detailed_description_html') {
          return {
            field_name: 'detailed_description_html',
            text_value: sanitizeProductHtml(
              `<h3>Phiên bản mô tả tái tạo cho ${productName}</h3><p>Nội dung được tối ưu theo yêu cầu${hint} dựa trên thông số: <strong>${keywords || 'Chính hãng'}</strong>.</p><ul><li>Hiệu suất ổn định suốt quá trình vận hành dài hạn.</li><li>Thiết kế hiện đại, dễ dàng vệ sinh và bảo dưỡng.</li></ul>`
            ),
          };
        }
        if (targetField === 'highlights') {
          const base = (keywords || 'Tiết kiệm điện, Êm ái, Bền bỉ, Chính hãng')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
          return {
            field_name: 'highlights',
            list_value: [
              ...base.map((b) => `${b} chuẩn hiệu suất cao`),
              `Cập nhật điểm nhấn lúc ${stamp}${hint}`,
            ].slice(0, 5),
          };
        }
        if (targetField === 'suggested_tags') {
          return {
            field_name: 'suggested_tags',
            list_value: [productName.toLowerCase(), 'chính hãng', 'tiết kiệm điện', 'giá tốt', 'shopmini'],
          };
        }
        return {
          field_name: 'target_audience',
          text_value: `Khách hàng đang tìm kiếm ${productName} chính hãng chất lượng cao${hint}.`,
        };
      }
    );
  },

  async getOrders(filters = {}) {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.ORDERS, { params: filters }),
      () => {
        let list = readStore(ADMIN_STORAGE.ORDERS, () => MOCK_INITIAL_ORDERS);
        const { status = 'ALL', keyword = '' } = filters;

        if (status && status !== 'ALL') {
          if (status === 'PENDING') {
            list = list.filter((o) => o.orderStatus === 'PENDING' || o.orderStatus === 'PENDING_CONFIRMATION');
          } else {
            list = list.filter((o) => o.orderStatus === status);
          }
        }
        if (keyword.trim()) {
          const q = keyword.trim().toLowerCase();
          list = list.filter(
            (o) =>
              o.orderCode.toLowerCase().includes(q) ||
              (o.shippingAddressSnapshot || '').toLowerCase().includes(q)
          );
        }
        return list;
      }
    );
  },

  async updateOrderStatus(orderCode, nextStatus) {
    return withMockFallback(
      () => axiosClient.patch(ENDPOINTS.ADMIN.ORDER_STATUS(orderCode), { orderStatus: nextStatus }),
      () => {
        const list = readStore(ADMIN_STORAGE.ORDERS, () => MOCK_INITIAL_ORDERS);
        const target = list.find((o) => o.orderCode === orderCode);
        if (!target) {
          throw { status: 404, code: 'NOT_FOUND', message: 'Không tìm thấy đơn hàng.' };
        }
        const allowed = VALID_ORDER_TRANSITIONS[target.orderStatus] || [];
        if (!allowed.includes(nextStatus)) {
          throw {
            status: 400,
            code: 'INVALID_ORDER_TRANSITION',
            message: `Không thể chuyển trạng thái từ ${target.orderStatus} sang ${nextStatus}.`,
          };
        }
        const updated = list.map((o) => {
          if (o.orderCode !== orderCode) return o;
          return {
            ...o,
            orderStatus: nextStatus,
            paymentStatus: nextStatus === 'COMPLETED' ? 'PAID' : o.paymentStatus,
          };
        });
        writeStore(ADMIN_STORAGE.ORDERS, updated);
        return updated.find((o) => o.orderCode === orderCode);
      }
    );
  },

  async getVouchers() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.VOUCHERS),
      () => readStore(ADMIN_STORAGE.VOUCHERS, seedAdminVouchers)
    );
  },

  async saveVoucher(id, payload) {
    return withMockFallback(
      () =>
        id
          ? axiosClient.put(ENDPOINTS.ADMIN.VOUCHER_DETAIL(id), payload)
          : axiosClient.post(ENDPOINTS.ADMIN.VOUCHERS, payload),
      () => {
        const list = readStore(ADMIN_STORAGE.VOUCHERS, seedAdminVouchers);
        const normalized = {
          ...payload,
          code: payload.code.trim().toUpperCase(),
          discountValue: Number(payload.discountValue),
          maxDiscountAmount:
            payload.discountType === 'PERCENT' ? Number(payload.maxDiscountAmount) : null,
          minOrderValue: Number(payload.minOrderValue || 0),
          usageLimit: Number(payload.usageLimit),
        };
        if (id) {
          const updated = list.map((v) => (v.id === Number(id) ? { ...v, ...normalized } : v));
          writeStore(ADMIN_STORAGE.VOUCHERS, updated);
          return updated.find((v) => v.id === Number(id));
        }
        if (list.some((v) => v.code === normalized.code)) {
          throw { status: 400, code: 'CONFLICT', message: 'Mã Voucher này đã tồn tại.' };
        }
        const created = { id: Date.now(), usedCount: 0, isActive: true, ...normalized };
        list.unshift(created);
        writeStore(ADMIN_STORAGE.VOUCHERS, list);
        return created;
      }
    );
  },

  async getReviews() {
    return withMockFallback(
      () => axiosClient.get(ENDPOINTS.ADMIN.REVIEWS),
      () => readStore(ADMIN_STORAGE.REVIEWS, seedAdminReviews)
    );
  },

  async toggleReviewVisibility(reviewId, isVisible) {
    return withMockFallback(
      () => axiosClient.patch(ENDPOINTS.ADMIN.REVIEW_VISIBILITY(reviewId), { isVisible }),
      () => {
        const list = readStore(ADMIN_STORAGE.REVIEWS, seedAdminReviews).map((r) =>
          r.id === Number(reviewId) ? { ...r, isVisible } : r
        );
        writeStore(ADMIN_STORAGE.REVIEWS, list);
        return list.find((r) => r.id === Number(reviewId));
      }
    );
  },

  async getAiSummaries() {
    return withMockFallback(
      () => axiosClient.get(`${ENDPOINTS.ADMIN.REVIEWS}/summaries`),
      () => readStore(ADMIN_STORAGE.AI_SUMMARIES, seedAiSummaries)
    );
  },

  async refreshAiReviewSummary(productId) {
    return withMockFallback(
      () => axiosClient.post(ENDPOINTS.ADMIN.REVIEW_AI_REFRESH(productId), {}, { timeout: 15000 }),
      async () => {
        await new Promise((r) => setTimeout(r, 700));
        const list = readStore(ADMIN_STORAGE.AI_SUMMARIES, seedAiSummaries).map((s) =>
          s.productId === Number(productId)
            ? {
                ...s,
                lastUpdatedAt: new Date().toISOString(),
                summaryText: `${s.summaryText} (Đã đồng bộ làm mới từ bình luận hiển thị mới nhất)`,
              }
            : s
        );
        writeStore(ADMIN_STORAGE.AI_SUMMARIES, list);
        return list.find((s) => s.productId === Number(productId));
      }
    );
  },
};
