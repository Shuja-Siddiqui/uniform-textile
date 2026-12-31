"use client";

import DOMPurify from "dompurify";
import { isAllowedChatImageUrl } from "@/lib/chat-image-url";

let imageHookBound = false;

function bindImageSanitizeHook() {
    if (imageHookBound || typeof window === "undefined") return;

    DOMPurify.addHook("uponSanitizeAttribute", (node, data) => {
        if (node.tagName === "IMG" && data.attrName === "src") {
            if (!isAllowedChatImageUrl(data.attrValue)) {
                data.keepAttr = false;
            }
        }
    });

    imageHookBound = true;
}

export default function HtmlMessage({ content }) {
    bindImageSanitizeHook();

    const cleanHTML = DOMPurify.sanitize(content || "", {
        ALLOWED_TAGS: [
            "h2", "h3", "h4",
            "p", "strong", "b",
            "ul", "ol", "li",
            "div", "span",
            "img",
            "br", "hr"
        ],
        ALLOWED_ATTR: ["class", "src", "alt", "width", "height"],
    });

    return (
        <div
            className="
        text-sm leading-6
        [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-3
        [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2
        [&_p]:mb-3
        [&_ul]:list-disc [&_ul]:pl-5
        [&_li]:mb-1
        [&_hr]:my-4
        [&_.chat-products]:mt-2 [&_.chat-products]:mb-1 [&_.chat-products]:flex [&_.chat-products]:flex-col [&_.chat-products]:gap-2
        [&_.chat-product]:flex [&_.chat-product]:items-center [&_.chat-product]:gap-2.5 [&_.chat-product]:border [&_.chat-product]:border-border [&_.chat-product]:bg-muted/40 [&_.chat-product]:p-1.5
        [&_.chat-product_img]:size-14 [&_.chat-product_img]:shrink-0 [&_.chat-product_img]:object-cover [&_.chat-product_img]:bg-muted
        [&_.chat-product-fallback]:size-14 [&_.chat-product-fallback]:shrink-0 [&_.chat-product-fallback]:bg-muted
        [&_.chat-product-body]:min-w-0 [&_.chat-product-body]:flex [&_.chat-product-body]:flex-1 [&_.chat-product-body]:flex-col [&_.chat-product-body]:gap-0.5
        [&_.chat-product-body_strong]:truncate [&_.chat-product-body_strong]:text-[13px] [&_.chat-product-body_strong]:font-semibold
        [&_.chat-product-body_span]:text-[11px] [&_.chat-product-body_span]:leading-4 [&_.chat-product-body_span]:text-muted-foreground
      "
            dangerouslySetInnerHTML={{ __html: cleanHTML }}
        />
    );
}
