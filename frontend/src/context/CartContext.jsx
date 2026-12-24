import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  addFoodCartItem,
  addProductCartItem,
  clearFoodCartApi,
  clearProductCartApi,
  deleteFoodCartItem,
  deleteProductCartItem,
  fetchFoodCart,
  fetchProductCart,
  updateFoodCartItem,
  updateProductCartItem,
} from '../services/cartService';

const CartContext = createContext(null);

const emptyCart = { items: [], subtotal: '0.00', total: '0.00' };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [productCartData, setProductCartData] = useState(emptyCart);
  const [foodCartData, setFoodCartData] = useState(emptyCart);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadCarts = useCallback(async () => {
    if (!user) {
      setProductCartData(emptyCart);
      setFoodCartData(emptyCart);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [pData, fData] = await Promise.all([
        fetchProductCart(),
        fetchFoodCart(),
      ]);
      setProductCartData(pData || emptyCart);
      setFoodCartData(fData || emptyCart);
    } catch {
      setError('Unable to load your carts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadCarts();
  }, [loadCarts]);

  const addToProductCart = async (productId, quantity = 1) => {
    const data = await addProductCartItem(productId, quantity);
    setProductCartData(data);
    return data;
  };

  const increaseProductQty = async (itemId) => {
    const item = productCartData.items.find((i) => i.id === itemId);
    if (!item) return;
    const data = await updateProductCartItem(itemId, item.quantity + 1);
    setProductCartData(data);
  };

  const decreaseProductQty = async (itemId) => {
    const item = productCartData.items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.quantity <= 1) {
      const data = await deleteProductCartItem(itemId);
      setProductCartData(data);
    } else {
      const data = await updateProductCartItem(itemId, item.quantity - 1);
      setProductCartData(data);
    }
  };

  const removeProductItem = async (itemId) => {
    const data = await deleteProductCartItem(itemId);
    setProductCartData(data);
  };

  const clearProductCart = async () => {
    const data = await clearProductCartApi();
    setProductCartData(data);
  };

  const addToFoodCart = async (menuItemId, quantity = 1) => {
    const data = await addFoodCartItem(menuItemId, quantity);
    setFoodCartData(data);
    return data;
  };

  const increaseFoodQty = async (itemId) => {
    const item = foodCartData.items.find((i) => i.id === itemId);
    if (!item) return;
    const data = await updateFoodCartItem(itemId, item.quantity + 1);
    setFoodCartData(data);
  };

  const decreaseFoodQty = async (itemId) => {
    const item = foodCartData.items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.quantity <= 1) {
      const data = await deleteFoodCartItem(itemId);
      setFoodCartData(data);
    } else {
      const data = await updateFoodCartItem(itemId, item.quantity - 1);
      setFoodCartData(data);
    }
  };

  const removeFoodItem = async (itemId) => {
    const data = await deleteFoodCartItem(itemId);
    setFoodCartData(data);
  };

  const clearFoodCart = async () => {
    const data = await clearFoodCartApi();
    setFoodCartData(data);
  };

  return (
    <CartContext.Provider
      value={{
        productCart: productCartData.items || [],
        productSubtotal: productCartData.subtotal || '0.00',
        productTotal: productCartData.total || '0.00',
        foodCart: foodCartData.items || [],
        foodSubtotal: foodCartData.subtotal || '0.00',
        foodTotal: foodCartData.total || '0.00',
        loading,
        error,
        refreshCarts: loadCarts,
        addToProductCart,
        increaseProductQty,
        decreaseProductQty,
        removeProductItem,
        clearProductCart,
        addToFoodCart,
        increaseFoodQty,
        decreaseFoodQty,
        removeFoodItem,
        clearFoodCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
