"use client";

import React, { createContext, useContext, useState } from "react";

interface CheckoutProduct {
  id: string;
  name: string;
  price: number;
  salePrice?: number | null;
  image: string;
  quantity: number;
  stock: number;
  productId?: string;
  variantId?: string;
  variantInfo?: Record<string, unknown>;
}

interface CheckoutProductContextType {
  checkoutProduct: CheckoutProduct | null;
  setCheckoutProduct: (product: CheckoutProduct | null) => void;
  clearCheckoutProduct: () => void;
}

const CheckoutProductContext = createContext<CheckoutProductContextType | undefined>(undefined);

export function CheckoutProductProvider({ children }: { children: React.ReactNode }) {
  const [checkoutProduct, setCheckoutProduct] = useState<CheckoutProduct | null>(null);

  const clearCheckoutProduct = () => setCheckoutProduct(null);

  return (
    <CheckoutProductContext.Provider value={{ checkoutProduct, setCheckoutProduct, clearCheckoutProduct }}>
      {children}
    </CheckoutProductContext.Provider>
  );
}

export function useCheckoutProduct() {
  const context = useContext(CheckoutProductContext);
  if (!context) {
    throw new Error("useCheckoutProduct must be used within a CheckoutProductProvider");
  }
  return context;
}