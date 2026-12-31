"use client"
import { useState, useContext, createContext } from "react";

const CurrencyContext = createContext();

export default function CurrencyProvider({ children }) {
    const [currency, setCurrency] = useState("USD");

    return (
        <CurrencyContext.Provider value={{ currency, setCurrency }}>
            {children}
        </CurrencyContext.Provider>
    )
}

export function useCurrency() {
    const ctx = useContext(CurrencyContext)
    return ctx
}

