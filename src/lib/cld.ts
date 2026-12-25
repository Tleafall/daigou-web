// Cloudinary 圖片網址加上自動格式／品質／寬度，手機載入更快。
// 只處理 Cloudinary 網址；其他網址（例如舊的 data: 圖片）原樣回傳。
export function cldUrl(url: string | undefined | null, width: number): string {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  // 已經加過轉換參數就不重複加
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d)/.test(url)) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

// 商品卡片用的正方形縮圖：Cloudinary 智慧裁切（g_auto 自動找商品主體）。
// 比單純置中裁切好：瘦長瓶子不會被切掉瓶蓋、情境照會對準商品，卡片仍是整齊正方形。
// 只處理 Cloudinary 網址；其他網址原樣回傳（交給 CSS object-cover）。
export function cldSquare(url: string | undefined | null, width: number): string {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d|c_)/.test(url)) return url;
  return url.replace("/upload/", `/upload/c_fill,g_auto,ar_1:1,w_${width},f_auto,q_auto/`);
}
