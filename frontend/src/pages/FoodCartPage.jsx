import { useState } from 'react';
import CartView from '../components/CartView';
import { useCart } from '../context/CartContext';

function FoodCartPage() {
  const {
    foodCart,
    foodSubtotal,
    foodTotal,
    loading,
    error,
    refreshCarts,
    increaseFoodQty,
    decreaseFoodQty,
    removeFoodItem,
    clearFoodCart,
  } = useCart();
  const [actionError, setActionError] = useState('');

  const runAction = async (fn) => {
    setActionError('');
    try {
      await fn();
    } catch (err) {
      setActionError(err.response?.data?.detail || 'Could not update food cart.');
    }
  };

  return (
    <CartView
      title="Food Cart"
      subtitle="Freshly prepared meals from local restaurants"
      orderType="food"
      items={foodCart}
      subtotal={foodSubtotal}
      total={foodTotal}
      loading={loading}
      error={error}
      actionError={actionError}
      onRetry={refreshCarts}
      onIncrease={(id) => runAction(() => increaseFoodQty(id))}
      onDecrease={(id) => runAction(() => decreaseFoodQty(id))}
      onRemove={(id) => runAction(() => removeFoodItem(id))}
      onClear={() => runAction(() => clearFoodCart())}
      onCheckoutSuccess={refreshCarts}
      continueTo="/restaurants"
      continueLabel="Continue Exploring Restaurants"
    />
  );
}

export default FoodCartPage;
