# HTML, CSS và khả năng tiếp cận

[Mục lục](README.md) · Trước: [Node.js và NestJS cho backend](21-nodejs.md) · Tiếp: [JavaScript 1: Nền tảng](23-js-1-nen-tang.md)

Bổ sung cho [frontend, mục 1–2](frontend.md#1-html-ngữ-nghĩa-và-khả-năng-tiếp-cận).

## 1. Trình duyệt dựng trang

```text
HTML → DOM ┐
CSS → CSSOM ┴→ style → layout → paint → composite
```

- CSS chặn việc vẽ. `<script>` thường chặn cả việc phân tích HTML.
- `defer`: tải song song, chạy sau khi phân tích xong, **đúng thứ tự**. `async`: chạy ngay khi tải xong, không giữ thứ tự. `type="module"` mặc định như `defer`.
- Đổi `width` hoặc `top` gây layout. Đổi `color` chỉ gây paint. Đổi `transform` và `opacity` thường chỉ cần composite, nên hợp để làm animation.

| Gợi ý tài nguyên | Khi nào |
|---|---|
| `preconnect` | Sắp gọi domain khác, như CDN ảnh |
| `preload` | Tài nguyên trang này chắc chắn cần sớm, như font chính |
| `prefetch` | Trang kế tiếp có thể cần |
| `fetchpriority="high"` | Ảnh LCP |

## 2. HTML đúng nghĩa

- Bố cục: `header`, `nav`, `main` (một cái), `article`, `section` có tiêu đề, `aside`, `footer`.
- Tiêu đề `h1` tới `h6` theo cấp nội dung, không theo cỡ chữ.
- Bảng dữ liệu dùng `<th scope="col">` và `<caption>`.
- Ảnh có ý nghĩa cần `alt` mô tả. Ảnh trang trí để `alt=""`.
- `autocomplete="email"`, `inputmode="numeric"`, `type="email"` cải thiện nhập liệu trên điện thoại.
- `type="number"` không hợp với số thẻ, mã OTP hoặc số điện thoại, vì đây không phải số lượng.

**Ảnh responsive:**

```html
<img src="/p/42-800.webp"
     srcset="/p/42-400.webp 400w, /p/42-800.webp 800w, /p/42-1600.webp 1600w"
     sizes="(min-width: 60rem) 33vw, 100vw"
     width="800" height="600" alt="Red ceramic teapot" loading="lazy" decoding="async">
```

`width` và `height` giúp trình duyệt giữ chỗ, tránh nhảy bố cục. Không đặt `loading="lazy"` cho ảnh LCP.

**SEO kỹ thuật:** `title` và mô tả riêng từng trang, `canonical`, dữ liệu có cấu trúc JSON-LD, `hreflang` cho đa ngôn ngữ, trang không tồn tại phải trả **mã 404 thật**, không phải 200.

## 3. Cascade, specificity và kế thừa

Thứ tự quyết định: nguồn gốc và `!important` → `@layer` → specificity → `@scope` (gần hơn thắng) → vị trí.

| Selector | Specificity |
|---|---|
| `#menu` | (1,0,0) |
| `.item.active`, `[type="text"]`, `:hover` | mỗi thành phần (0,1,0) |
| `ul li`, `::before` | mỗi thành phần (0,0,1) |
| `:is(#a, .b)` | Lấy **cao nhất** trong danh sách |
| `:where(...)` | Luôn 0 |

`@layer reset, base, components, utilities;` khai báo thứ tự một lần, layer sau thắng layer trước bất kể specificity. CSS nằm **ngoài** layer thắng mọi layer, nhưng với `!important` thì thứ tự đảo lại.

`:where()` hợp cho CSS thư viện vì dễ ghi đè.

## 4. Layout

**Flexbox:** `flex: 1` là `1 1 0`, chia đều theo khoảng trống. `flex: auto` là `1 1 auto`, chia theo nội dung. Phần tử con có `min-width: auto` nên không co dưới nội dung, đặt `min-width: 0` để cắt chữ.

**Grid:** `auto-fill` giữ cột trống, `auto-fit` gộp cột trống lại. `subgrid` cho phần tử con dùng chung đường lưới của cha, ví dụ căn tiêu đề các thẻ sản phẩm.

```css
.page {
  display: grid;
  grid-template: "header header" auto "nav main" 1fr / 16rem minmax(0, 1fr);
  min-height: 100dvh; /* accounts for mobile browser toolbars */
}
.card-list { container-type: inline-size; }

/* Reacts to the width of the container, not of the viewport */
@container (min-width: 40rem) {
  .card { display: grid; grid-template-columns: 12rem 1fr; }
}
```

**Vị trí:** `absolute` tính theo tổ tiên gần nhất có `position` khác `static`. `sticky` không ăn khi thiếu `top`, hoặc khi một tổ tiên có `overflow` khác `visible`. `fixed` bên trong phần tử có `transform` sẽ bám theo phần tử đó.

**Margin collapse:** margin dọc của hai khối kề nhau gộp lại. Tránh bằng `gap` hoặc `display: flow-root`.

## 5. Responsive và đơn vị

- `rem` cho cỡ chữ và khoảng cách, để tôn trọng cỡ chữ người dùng chọn. `em` theo cỡ chữ phần tử. `ch` cho độ rộng dòng.
- `clamp(1rem, 0.8rem + 1vw, 1.5rem)` cho cỡ chữ co giãn có giới hạn. Giữ phần `rem` để vẫn phóng to được.
- Viết mobile trước, mở rộng bằng `min-width`.
- `prefers-reduced-motion`, `prefers-color-scheme` tôn trọng cài đặt hệ thống.
- Thuộc tính logic như `margin-inline-start` đúng cho cả ngôn ngữ viết từ phải sang.

## 6. Tổ chức CSS trong dự án lớn

| Cách | Được | Mất |
|---|---|---|
| Scoped CSS của Vue | Cách ly, đơn giản | Style cho component con cần `:deep()` |
| CSS Modules | Tên lớp duy nhất, kiểm tra được | Hơi dài dòng |
| Utility như Tailwind | Nhất quán, CSS không phình theo tính năng | HTML dài, cần tách component |
| BEM | Không cần công cụ | Dựa vào kỷ luật |

**Design token** bằng CSS custom property giúp đổi giao diện tối mà không viết lại component. Biến CSS được kế thừa và đổi được lúc chạy, khác với biến Sass đã tính xong khi build.

`scoped` gắn thuộc tính `data-v-xxx`. Phần tử gốc của component con vẫn chịu ảnh hưởng của cả cha và con.

## 7. Khả năng tiếp cận

Bốn nguyên tắc WCAG: nhận biết được, thao tác được, hiểu được, bền vững. Mức mục tiêu thường là **AA**.

- Tương phản chữ thường 4,5:1, chữ lớn 3:1, thành phần giao diện 3:1.
- Mọi thao tác làm được bằng bàn phím, thứ tự focus hợp lý, **không xóa outline** mà không thay bằng `:focus-visible`.
- Không truyền đạt chỉ bằng màu. Lỗi cần biểu tượng hoặc chữ.
- Thông báo động dùng `role="status"` hoặc `aria-live="polite"`, và vùng này phải **có sẵn** trong DOM trước khi đổi nội dung.
- SPA chuyển trang: cập nhật `document.title` và đưa focus về tiêu đề hoặc `main`.

**Modal bằng `<dialog>`:**

```html
<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this order?</h2>
  <form method="dialog">
    <button value="cancel" autofocus>Keep it</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
<script type="module">
  const dialog = document.querySelector('#confirm');
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'delete') console.log('deleting');
  });
  dialog.showModal(); // Esc, inert background and focus return are built in
</script>
```

**Combobox, tab, menu** tự viết phải theo mẫu của ARIA Authoring Practices, gồm phím mũi tên và `aria-activedescendant` hoặc roving `tabindex`. Dùng thư viện headless thường rẻ hơn.

**Kiểm tra:** axe tự động bắt được một phần lỗi. Phần còn lại phải thử bằng bàn phím, phóng to 200% và trình đọc màn hình.

**Luyện:** [079](https://giathanh.github.io/senior-interview-prep/#q79)

## 8. Form ở mức production

- Kiểm tra khi rời ô (`blur`) và khi submit, không báo lỗi ngay lúc đang gõ lần đầu.
- Submit lỗi: đưa focus về ô lỗi đầu tiên, giữ nguyên dữ liệu đã nhập.
- Kiểm tra ở client để tiện dụng, ở server để đúng. Ánh xạ lỗi `422` về đúng ô.
- Cảnh báo khi rời trang mà form chưa lưu.
- Không vô hiệu hóa nút submit vì form chưa hợp lệ, vì người dùng không biết thiếu gì.

## 9. Câu hỏi đào sâu

**`display: none`, `visibility: hidden`, `opacity: 0`?** Cái đầu bỏ khỏi layout. Cái thứ hai giữ chỗ, không tương tác được. Cái thứ ba vẫn nhấn và focus được.

**Pseudo-class và pseudo-element?** `:hover` là trạng thái. `::before` là phần tử ảo.

**`:has()` làm được gì?** Chọn cha theo con, ví dụ `.field:has(:invalid)`.

**Vì sao animation giật?** Đang đổi thuộc tính gây layout, hoặc luồng chính bận. Chuyển sang `transform` và đo bằng tab Performance.

**`will-change` có nên thêm khắp nơi?** Không. Mỗi lớp tốn bộ nhớ đồ họa. Chỉ dùng sát lúc cần.

---

[Mục lục](README.md) · Trước: [Node.js và NestJS cho backend](21-nodejs.md) · Tiếp: [JavaScript 1: Nền tảng](23-js-1-nen-tang.md)
