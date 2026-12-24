import { useState } from 'react';
import CartView from '../components/CartView';
import { useCart } from '../context/CartContext';

function ProductCartPage() {
  const {
    productCart,
    productSubtotal,
    productTotal,
    loading,
    error,
    refreshCarts,
    increaseProductQty,
    decreaseProductQty,
    removeProductItem,
    clearProductCart,
  } = useCart();
  const [actionError, setActionError] = useState('');

  const runAction = async (fn) => {
    setActionError('');
    try {
      await fn();
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Could not update product cart.');
    }
  };

  return (
    <CartView
      title="Product Cart"
      subtitle="Groceries, bakery items, beverages, and home essentials"
      orderType="product"
      items={productCart}
      subtotal={productSubtotal}
      total={productTotal}
      loading={loading}
      error={error}
      actionError={actionError}
      onRetry={refreshCarts}
      onIncrease={(id) => runAction(() => increaseProductQty(id))}
      onDecrease={(id) => runAction(() => decreaseProductQty(id))}
      onRemove={(id) => runAction(() => removeProductItem(id))}
      onClear={() => runAction(() => clearProductCart())}
      onCheckoutSuccess={refreshCarts}
      continueTo="/products"
      continueLabel="Continue Shopping Products"
    />
  );
}

export default ProductCartPage;
