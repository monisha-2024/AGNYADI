
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("agnyadi_cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("agnyadi_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (item, type = "product") => {
    setCart((previous) => {
      const existing = previous.find(
        (cartItem) =>
          cartItem.id === item.id && cartItem.type === type
      );

      if (existing) {
        return previous.map((cartItem) =>
          cartItem.id === item.id && cartItem.type === type
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [
        ...previous,
        { ...item, type, quantity: 1 },
      ];
    });
  };

  const updateQuantity = (id, type, quantity) => {
    if (quantity < 1) return;

    setCart((previous) =>
      previous.map((item) =>
        item.id === id && item.type === type
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (id, type) => {
    setCart((previous) =>
      previous.filter(
        (item) => !(item.id === id && item.type === type)
      )
    );
  };

  const clearCart = () => setCart([]);

  const totalAmount = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
