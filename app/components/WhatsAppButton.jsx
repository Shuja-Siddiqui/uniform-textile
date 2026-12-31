"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCart } from "../context/Cart";
import { useCustomizedCart } from "../context/CustomizedRibbon";
import {
  buildInquiryWhatsAppMessage,
  whatsappUrl,
} from "../../lib/whatsapp";

export default function WhatsAppButton() {
  const pathname = usePathname();
  const { cart } = useCart();
  const { Customizedcart } = useCustomizedCart();
  const text = buildInquiryWhatsAppMessage({
    pathname,
    cart,
    customizedCart: Customizedcart,
  });
  const href = whatsappUrl(text);

  return (
    <div className="group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:right-6 sm:bottom-8">
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping group-hover:hidden" />
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full bg-[#25D366] shadow-lg shadow-green-500/40 transition-all duration-300 ease-out hover:scale-110 hover:shadow-xl hover:shadow-green-500/60 active:scale-95 md:h-16 md:w-16 cursor-pointer"
      >
        <Image
          src="/wattsapp background.png"
          alt="WhatsApp"
          width={64}
          height={64}
          className="h-full w-full object-cover"
        />
      </a>
    </div>
  );
}
