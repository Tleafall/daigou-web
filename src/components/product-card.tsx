import Link from "next/link";
import type { Product } from "@/lib/mock-data";
import { formatTWD } from "@/lib/format";
import { productCountLabel } from "@/lib/store";
import { categoryName } from "@/lib/category-store";
import { cldUrl } from "@/lib/cld";

export async function ProductCard({ product }: { product: Product }) {
  // 只有「不同規格價格不一樣」時才顯示「起」（都同價就直接顯示金額）
  const prices = product.variants.map((v) => v.price);
  const hasPriceRange = prices.length > 0 && Math.max(...prices) > Math.min(...prices);
  const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
  const countLabel = await productCountLabel(product.slug, totalStock);
  const catName = await categoryName(product.categorySlug);

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-100"
    >
      <div
        className="relative aspect-square w-full overflow-hidden"
        style={{
          // 有照片時用白底（照片完整顯示不裁切）；沒照片才用漸層色塊
          background: product.images[0]
            ? "#ffffff"
            : `linear-gradient(135deg, ${product.gradient[0]}, ${product.gradient[1]})`,
        }}
      >
        {product.images[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cldUrl(product.images[0].url, 600)}
            alt={product.title}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {totalStock === 0 && (
          <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
            售罄
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <span className="mb-1 w-fit rounded bg-muted px-1.5 py-0.5 text-[10px] text-ink/40">
          {catName}
        </span>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-ink/90 group-hover:text-brand">
          {product.title}
        </h3>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-base font-bold text-brand">
            {formatTWD(product.price)}
            {hasPriceRange && <span className="ml-1 text-xs font-normal text-ink/40">起</span>}
          </span>
          {countLabel && <span className="text-xs text-ink/40">{countLabel}</span>}
        </div>
      </div>
    </Link>
  );
}
