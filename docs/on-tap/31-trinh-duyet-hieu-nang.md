# Trình duyệt, hiệu năng và bảo mật frontend

[Mục lục](README.md) · Trước: [Vue, phần 4: Test, Nuxt và nâng cấp dự án cũ](30-vue-4-test-nuxt.md) · Tiếp: [Kiến trúc, công cụ và kiểm thử frontend](32-kien-truc-frontend.md)

Bổ sung cho [frontend, mục 12, 15 và 16](frontend.md#15-hiệu-năng).

## 1. Chẩn đoán hiệu năng có phương pháp

1. **Dữ liệu thật (RUM)** cho biết có vấn đề không, ở trang nào, thiết bị nào. Dữ liệu phòng lab (Lighthouse) giúp tái hiện.
2. Xác định loại: mạng, JavaScript, render hay server.
3. Đặt giả thuyết, đo, sửa một thứ, đo lại.
4. Đặt **performance budget** trong CI để không thụt lùi.

**Tách LCP** thành bốn đoạn: TTFB → chờ bắt đầu tải ảnh → tải ảnh → chờ vẽ. Đoạn nào dài nhất thì sửa đoạn đó. Ảnh LCP do JavaScript chèn vào thường kéo dài đoạn thứ hai.

**Tách INP** thành: chờ xử lý (luồng chính bận) → chạy handler → vẽ khung hình tiếp. Handler nên cập nhật giao diện trước, việc nặng làm sau.

## 2. Luồng chính và tác vụ dài

Tác vụ trên 50 ms là **long task**. Nhường luồng giữa các phần việc:

```js
const yieldToMain = () =>
  globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r));

async function processInChunks(items, handle, budgetMs = 8) {
  let start = performance.now();
  for (const item of items) {
    handle(item);
    if (performance.now() - start > budgetMs) {
      await yieldToMain(); // let the browser handle input and paint
      start = performance.now();
    }
  }
}
let sum = 0;
await processInChunks([1, 2, 3], (n) => { sum += n; });
console.log(sum); // 6
```

- **Web Worker** cho tính toán thuần: phân tích CSV, lọc dữ liệu lớn. Dữ liệu được sao chép khi truyền, `ArrayBuffer` có thể chuyển quyền sở hữu. Worker không truy cập DOM.
- `requestAnimationFrame` cho cập nhật hình ảnh. `requestIdleCallback` cho việc không gấp.
- **Layout thrashing:** xen kẽ đọc `offsetHeight` với ghi style trong vòng lặp buộc trình duyệt tính layout liên tục. Đọc hết rồi mới ghi.
- `content-visibility: auto` bỏ qua phần ngoài màn hình của trang dài.

**Luyện:** [066](https://giathanh.github.io/senior-interview-prep/#q66) · [076](https://giathanh.github.io/senior-interview-prep/#q76)

## 3. Giảm JavaScript

- Phân tích bundle trước, thường có vài thư viện chiếm phần lớn.
- Tách theo route, rồi theo tính năng nặng như trình soạn thảo, biểu đồ.
- Tránh **waterfall:** component tải xong mới gọi API, API xong mới tải component con. Bắt đầu gọi dữ liệu ngay khi vào route.
- Script bên thứ ba (chat, theo dõi) thường là thủ phạm chính của INP. Tải trễ, và hỏi lại có còn cần không.
- Nén Brotli, gửi cú pháp hiện đại, không polyfill thừa.

**Font:** WOFF2, cắt tập ký tự **có tiếng Việt**, `font-display: swap`, preload một font chính, dùng `size-adjust` ở font dự phòng để giảm nhảy chữ.

## 4. Cache và triển khai

| File | Cache-Control |
|---|---|
| `app.4f3a9c.js` | `public, max-age=31536000, immutable` |
| `index.html` | `no-cache` |
| API dữ liệu riêng | `private, no-store` hoặc `private, no-cache` kèm ETag |

- Tải asset mới lên **trước**, đổi `index.html` sau, giữ asset cũ vài ngày cho tab đang mở.
- **bfcache** giữ nguyên trang khi bấm Back. `unload` làm mất khả năng này, dùng `pagehide`. Kiểm tra `event.persisted` ở `pageshow` để làm mới dữ liệu nhạy cảm sau đăng xuất.

**Luyện:** [101](https://giathanh.github.io/senior-interview-prep/#q101) · [217](https://giathanh.github.io/senior-interview-prep/#q217)

## 5. Lưu trữ phía trình duyệt

| | Dung lượng | Đặc điểm |
|---|---|---|
| Cookie | Khoảng 4 KB mỗi cookie | Tự gửi theo request, có `HttpOnly` |
| `localStorage` | Khoảng 5 MB | **Đồng bộ**, chuỗi, dùng chung mọi tab |
| `sessionStorage` | Khoảng 5 MB | Riêng từng tab |
| IndexedDB | Lớn | Bất đồng bộ, có index và transaction |
| Cache Storage | Lớn | Cặp request và response, dùng với service worker |

- Ghi `localStorage` có thể ném lỗi khi đầy hoặc bị chặn, nên bọc `try`.
- Đồng bộ giữa các tab bằng sự kiện `storage` hoặc `BroadcastChannel`, ví dụ đăng xuất mọi tab.
- **Service worker** chọn chiến lược theo loại: cache-first cho asset có hash, network-first cho HTML, stale-while-revalidate cho dữ liệu ít đổi. Phải có kế hoạch gỡ: một service worker lỗi giữ người dùng ở bản cũ rất lâu.

## 6. Bảo mật phía client

**XSS trong Vue:** `v-html`, `:href="userUrl"` với `javascript:`, dựng component từ template do người dùng nhập, trộn Vue vào trang đã có HTML của người dùng.

```ts
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

/** Returns a safe href or null. Relative URLs resolve against the base. */
export function safeHref(input: string, base = 'https://app.example.com'): string | null {
  try {
    const url = new URL(input, base)
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null
  } catch {
    return null
  }
}
```

- **CSP** với nonce, và `require-trusted-types-for 'script'` ở trình duyệt hỗ trợ.
- **Open redirect:** `?next=https://evil.com` sau đăng nhập. Chỉ nhận đường dẫn nội bộ, và `//evil.com` cũng là URL tuyệt đối.
- `postMessage`: luôn kiểm tra `event.origin`, và chỉ định `targetOrigin` thay vì `*`.
- Link mở tab mới tới trang ngoài: trình duyệt hiện đại mặc định `noopener`, vẫn nên ghi rõ `rel="noopener noreferrer"`.
- **SRI** cho script từ CDN ngoài.
- Mọi thứ trong bundle là công khai: khóa API, URL nội bộ, cờ tính năng chưa phát hành, source map.

**Sanctum cho SPA:** gọi `/sanctum/csrf-cookie`, gửi kèm `credentials: 'include'`, đưa cookie `XSRF-TOKEN` (đã giải mã URL) vào header `X-XSRF-TOKEN`. Gặp `419` thì lấy lại token rồi thử một lần.

**Luyện:** [058](https://giathanh.github.io/senior-interview-prep/#q58) · [060](https://giathanh.github.io/senior-interview-prep/#q60) · [061](https://giathanh.github.io/senior-interview-prep/#q61)

## 7. Làm mới token không bị gọi trùng

Mười request cùng nhận `401` chỉ được gây **một** lần làm mới:

```ts
type Refresh = () => Promise<void>

export function createAuthFetch(baseFetch: typeof fetch, refresh: Refresh): typeof fetch {
  let refreshing: Promise<void> | null = null

  return async (input, init) => {
    // Build the request once and send clones: a body can be read only once.
    const request = new Request(input, init)
    const first = await baseFetch(request.clone())
    if (first.status !== 401) return first

    // Everyone who sees 401 awaits the same refresh.
    refreshing ??= refresh().finally(() => { refreshing = null })
    await refreshing
    return baseFetch(request) // one retry only, avoids an endless loop
  }
}
```

Với nhiều tab, refresh token xoay vòng có thể bị hai tab dùng cùng lúc. Dùng `navigator.locks` để chỉ một tab làm mới.

**Luyện:** [059](https://giathanh.github.io/senior-interview-prep/#q59)

## 8. SSR, hydration và cache

- **Streaming SSR** gửi phần đầu sớm. **Partial/lazy hydration** hoãn gắn sự kiện cho phần chưa thấy. **ISR** dựng lại trang tĩnh theo thời gian.
- Dữ liệu tải trên server phải được chuyển sang client để không gọi lại. Khi nhúng vào HTML phải escape `<`, nếu không là lỗ XSS.
- State theo request: tạo app, router, Pinia, client query mới mỗi lần.
- Cookie của người dùng phải được chuyển tiếp khi server gọi API, và **chỉ** tới API của mình.
- Trang có dữ liệu riêng: `Cache-Control: private`. Lỗi cache nhầm ở CDN là sự cố lộ dữ liệu.
- Giờ địa phương: render dạng cố định ở server rồi đổi ở `onMounted`.

**Nuxt cần biết:** `useFetch` và `useAsyncData` tránh gọi hai lần, `$fetch` trần trong `setup` thì gọi cả hai phía. `useState` thay cho `ref` cấp module. `routeRules` chọn cách render theo từng route. `runtimeConfig` tách biến riêng tư và công khai.

**Luyện:** [077](https://giathanh.github.io/senior-interview-prep/#q77) · [166](https://giathanh.github.io/senior-interview-prep/#q166)

## 9. Quan sát frontend

- Theo dõi: lỗi JavaScript theo phiên bản, Web Vitals p75 theo route, tỷ lệ lỗi API nhìn từ client, tỷ lệ hoàn thành luồng chính.
- Gửi dữ liệu khi rời trang bằng `navigator.sendBeacon` hoặc `fetch` kèm `keepalive`, ở sự kiện `visibilitychange`.
- Gắn `X-Request-Id` để nối lỗi trên giao diện với log backend.
- Lọc dữ liệu cá nhân khỏi báo cáo lỗi và session replay.

## 10. Câu hỏi đào sâu

**Trang chậm, bạn làm gì đầu tiên?** Hỏi chậm ở đâu, với ai, từ khi nào. Xem dữ liệu thật rồi mới mở Lighthouse.

**Điểm Lighthouse 100 có đủ không?** Không. Đó là một lần tải trên một thiết bị giả lập và không đo INP thật.

**CSR kèm prerender có thay SSR được không?** Được nếu nội dung ít đổi và giống nhau với mọi người.

**Reflow khác repaint?** Reflow tính lại vị trí và kích thước, thường kéo theo repaint.

**Vì sao không lưu JWT trong `localStorage`?** Script nào chạy trong trang cũng đọc được và mang đi dùng ở nơi khác. Cookie `HttpOnly` chặn việc mang đi, không chặn script gửi request ngay tại trang.

> **English:** "I split LCP into TTFB, resource delay, download and render delay, then fix the largest part first."

---

[Mục lục](README.md) · Trước: [Vue, phần 4: Test, Nuxt và nâng cấp dự án cũ](30-vue-4-test-nuxt.md) · Tiếp: [Kiến trúc, công cụ và kiểm thử frontend](32-kien-truc-frontend.md)
