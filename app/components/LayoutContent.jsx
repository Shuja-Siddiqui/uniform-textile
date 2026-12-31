"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Fotter from "./Fotter";
import Navbar from "./Navbar";
import CartProvider from "../context/Cart";
import CustomizedRibbon from "../context/CustomizedRibbon";
import CurrencyProvider from "../context/CurrencyExchanger";
import { ThemeProvider } from "../context/Theme";
import Chatbot from "../components/ChatBot";
import WhatsAppButton from "../components/WhatsAppButton";
import { slideUp } from "../../lib/motion";

export default function LayoutContent({ children }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const noLayoutRoutes = ["/03034367866", "/dashbord", "/dashboard"];
  const shouldHideLayout = noLayoutRoutes.includes(pathname);

  if (shouldHideLayout) {
    return (
      <ThemeProvider>
        <div className="theme-app min-h-screen overflow-x-clip bg-background text-foreground">
          {children}
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <CustomizedRibbon>
        <CurrencyProvider>
          <CartProvider>
            <div className="theme-app min-h-screen overflow-x-clip bg-background text-foreground">
              <div className="sticky top-0 z-40 w-full bg-background">
                <Navbar />
              </div>

              <main className="min-h-[60vh] bg-background">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  {children}
                </motion.div>
              </main>

              <div className="theme-footer bg-background pb-24">
                <Fotter />
              </div>

              <WhatsAppButton />

              <motion.button
                className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-50 cursor-pointer sm:bottom-8 sm:left-6"
                onClick={() => setIsOpen((prev) => !prev)}
                type="button"
                aria-label={isOpen ? "Close assistant" : "Open assistant"}
                aria-expanded={isOpen}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="absolute -inset-1 rounded-full bg-primary/35 blur-md transition-colors" />
                <span className="relative flex size-14 items-center justify-center rounded-full border border-primary-foreground/15 bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-colors md:size-16">
                  <AnimatePresence mode="wait" initial={false}>
                    {isOpen ? (
                      <motion.span
                        key="close"
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <X className="size-6" strokeWidth={1.75} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="bot"
                        initial={{ rotate: 90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: -90, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Bot className="size-6" strokeWidth={1.75} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {!isOpen && (
                    <span className="absolute top-1 right-1 flex size-2.5">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary-foreground/80 opacity-75" />
                      <span className="relative size-2.5 rounded-full bg-primary-foreground" />
                    </span>
                  )}
                </span>
              </motion.button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 z-50 flex items-end justify-start bg-black/45 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
                  >
                    <motion.div
                      variants={slideUp}
                      initial="hidden"
                      animate="show"
                      exit="hidden"
                      onClick={(e) => e.stopPropagation()}
                      className="relative mb-16 w-full max-w-md sm:mb-0"
                    >
                      <Chatbot />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CartProvider>
        </CurrencyProvider>
      </CustomizedRibbon>
    </ThemeProvider>
  );
}
