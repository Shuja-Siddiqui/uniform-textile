"use client";

import SimpleBar from "simplebar-react";

/** Themed SimpleBar wrapper — CSS loaded once from app/layout.jsx */
export default function ScrollArea({
  children,
  className = "",
  style,
  autoHide = true,
}) {
  return (
    <SimpleBar
      autoHide={autoHide}
      className={`theme-scroll ${className}`}
      style={style}
    >
      {children}
    </SimpleBar>
  );
}
