"use client";

import { useState, createContext, useContext } from 'react';

const CartContext = createContext();

export default function CartProvider({ children }) {
    const [cart, setCart] = useState([]);

    // Add to cart
    const addToCart = (products) => {
        const addedQty = Number(products.quantity) > 0 ? Number(products.quantity) : 1;

        setCart((data) => {
            const existingProduct = data.find((item) => item.id === products.id);

            if (existingProduct) {
                return data.map((item) =>
                    item.id === products.id
                        ? { ...item, quantity: Number(item.quantity || 0) + addedQty }
                        : item
                );
            }

            return [...data, { ...products, quantity: addedQty }];
        });
    };

    const updateCartQuantity = (id, quantity) => {
        const nextQuantity = Math.max(0, Number(quantity) || 0);

        setCart((data) =>
            data.map((item) =>
                item.id === id ? { ...item, quantity: nextQuantity } : item
            )
        );
    };

    // Delete from cart 
    const deleteCart = (id) => {
        setCart((data) => {
            return data.filter((item) => item.id !== id);
        });
    };

    // Clear cart
    function clearCart() {
        setCart([]);
    }

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                updateCartQuantity,
                deleteCart,
                clearCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    return context;
}
