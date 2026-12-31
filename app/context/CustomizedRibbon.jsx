"use client";

import { useState, createContext, useContext } from "react";


const CustomizedContext = createContext();

export default function CustomizedRibbon({ children }) {
  const [Customizedcart, setCustomizedCart] = useState([]);

  const addToCustomizedCart = (newItem) => {
    setCustomizedCart((prevData) => {
      const existingProduct = prevData.find((item) => item.id === newItem.id);
      const addedQty = Number(newItem.quantity) > 0 ? Number(newItem.quantity) : 1;

      if (existingProduct) {
        return prevData.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: (Number(item.quantity) || 1) + addedQty }
            : item
        );
      }
      return [...prevData, { ...newItem, quantity: addedQty }];
    });
  };

  const updateCustomizedCartQuantity = (id, quantity) => {
    const nextQuantity = Math.max(0, Number(quantity) || 0);

    setCustomizedCart((prevData) =>
      prevData.map((item) =>
        item.id === id ? { ...item, quantity: nextQuantity } : item
      )
    );
  };

  const deleteCustomizedCart = (id) => {
    setCustomizedCart((prevData) => prevData.filter((item) => item.id !== id));
  };

  function clearCustomizedCart() {
    setCustomizedCart([]);
  }

  return (
    <CustomizedContext.Provider
      value={{
        Customizedcart,
        addToCustomizedCart,
        updateCustomizedCartQuantity,
        deleteCustomizedCart,
        clearCustomizedCart,
      }}
    >
      {children}
    </CustomizedContext.Provider>
  );
}

export function useCustomizedCart() {
  const context = useContext(CustomizedContext);
  if (!context) {
    throw new Error(
      "useCustomizedCart must be used within a CustomizedRibbon provider"
    );
  }
  return context;
}
