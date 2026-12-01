import type { Product } from "@freshcart/core";
import { asset, cn } from "@/lib/cn";

export function ProductThumb({ product, size = 64, className }: { product: Product; size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[18px]", className)}
      style={{ width: size, height: size, background: product.tint }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, tiny local PNGs */}
      <img
        src={asset(`/img/${product.image}.png`)}
        alt=""
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        loading="lazy"
        decoding="async"
        className="drop-shadow-[0_6px_8px_rgb(0_0_0/0.12)]"
      />
    </span>
  );
}
