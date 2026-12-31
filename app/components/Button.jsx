import { ArrowRight } from "lucide-react";
import Link from "next/link";

const ButtonUpgradeDemo = ({ variant }) => {
  if (variant === "button") {
    return (
      <Link
        href="/builders"
        className="group inline-flex w-full items-center justify-center gap-2 bg-white px-7 py-3.5 text-[12px] font-semibold tracking-[0.16em] text-black uppercase transition hover:bg-white/90 sm:w-auto"
      >
        Ribbon builder
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
      </Link>
    );
  }

  return (
    <a
      href="#catalog"
      className="inline-flex w-full items-center justify-center border border-white/35 px-7 py-3.5 text-[12px] font-semibold tracking-[0.16em] text-white uppercase transition hover:border-white hover:bg-white/5 sm:w-auto"
    >
      Browse catalog
    </a>
  );
};

export default ButtonUpgradeDemo;
