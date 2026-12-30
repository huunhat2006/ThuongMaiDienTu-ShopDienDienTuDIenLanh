import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { storefrontApi } from '../api/storefrontApi.js';

export const fetchCart = createAsyncThunk('cart/fetchCart', async () => {
  return storefrontApi.getCart();
});

export const addToCartThunk = createAsyncThunk(
  'cart/addItem',
  async ({ variantId, quantity }, { rejectWithValue }) => {
    try {
      return await storefrontApi.addToCart({ variantId, quantity });
    } catch (err) {
      return rejectWithValue(err?.message || 'Không thể thêm vào giỏ hàng.');
    }
  }
);

export const updateCartQtyThunk = createAsyncThunk(
  'cart/updateQty',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      return await storefrontApi.updateCartItem(itemId, quantity);
    } catch (err) {
      return rejectWithValue(err?.message || 'Không thể cập nhật số lượng.');
    }
  }
);

export const removeCartItemThunk = createAsyncThunk('cart/removeItem', async (itemId) => {
  return storefrontApi.removeCartItem(itemId);
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    selectedIds: [],
    loading: false,
    error: null,
  },
  reducers: {
    toggleSelectCartItem: (state, action) => {
      const id = action.payload;
      if (state.selectedIds.includes(id)) {
        state.selectedIds = state.selectedIds.filter((i) => i !== id);
      } else {
        state.selectedIds.push(id);
      }
    },
    toggleSelectAllCartItems: (state, action) => {
      const selectableIds = state.items.filter((i) => !i.productHidden && i.stockQuantity > 0).map((i) => i.id);
      state.selectedIds = action.payload ? selectableIds : [];
    },
    setSelectedCartIds: (state, action) => {
      state.selectedIds = action.payload;
    },
    clearCartLocal: (state) => {
      state.loading = false;
      state.error = null;
      state.items = [];
      state.selectedIds = [];
    },
  },
  extraReducers: (builder) => {
    const syncItems = (state, action) => {
      state.loading = false;
      state.error = null;
      const items = action.payload?.items || [];
      state.items = items;
      const validIds = new Set(items.filter((i) => !i.productHidden && i.stockQuantity > 0).map((i) => i.id));
      state.selectedIds = state.selectedIds.filter((id) => validIds.has(id));
    };

    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, syncItems)
      .addCase(fetchCart.rejected, (state, action) => {
        state.error = action.error.message || 'Vui lòng kiểm tra kết nối.';
        state.loading = false;
      })
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        syncItems(state, action);
        const latest = state.items.find(item => item.variantId === action.meta.arg.variantId);
        if (latest && latest.stockQuantity > 0 && !state.selectedIds.includes(latest.id)) {
          state.selectedIds.push(latest.id);
        }
      })
      .addCase(updateCartQtyThunk.fulfilled, syncItems)
      .addCase(removeCartItemThunk.fulfilled, syncItems);
  },
});

export const {
  toggleSelectCartItem,
  toggleSelectAllCartItems,
  setSelectedCartIds,
  clearCartLocal,
} = cartSlice.actions;
export default cartSlice.reducer;
