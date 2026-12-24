# Kiến trúc, công cụ và kiểm thử frontend

[Mục lục](README.md) · Trước: [Trình duyệt, hiệu năng và bảo mật frontend](31-trinh-duyet-hieu-nang.md)

Bổ sung cho [frontend, mục 13 và 17–19](frontend.md#17-kiến-trúc-frontend).

## 1. Phân loại state

| Loại | Ví dụ | Nơi đặt |
|---|---|---|
| Server state | Danh sách đơn | TanStack Query hoặc tương đương |
| URL state | Bộ lọc, trang, tab | Router |
| Form state | Giá trị đang nhập, lỗi | Trong form |
| UI cục bộ | Đang mở, đang hover | `ref` trong component |
| Client state toàn cục | Người dùng, giao diện, giỏ hàng | Pinia |

Phần lớn "vấn đề quản lý state" là do để server state trong store toàn cục.

**Máy trạng thái:** luồng nhiều bước như thanh toán nên có trạng thái tường minh và bảng chuyển trạng thái, thay vì năm biến boolean:

```ts
type State = 'cart' | 'address' | 'paying' | 'unknown' | 'done' | 'failed'
type Event = 'NEXT' | 'PAY' | 'OK' | 'DECLINED' | 'TIMEOUT' | 'RETRY'

const transitions: Record<State, Partial<Record<Event, State>>> = {
  cart: { NEXT: 'address' },
  address: { PAY: 'paying' },
  paying: { OK: 'done', DECLINED: 'failed', TIMEOUT: 'unknown' },
  unknown: { OK: 'done', DECLINED: 'failed' }, // ask the server, never pay again blindly
  failed: { RETRY: 'paying' },
  done: {},
}

export function next(state: State, event: Event): State {
  return transitions[state][event] ?? state // impossible events are ignored
}
```

**Luyện:** [073](https://giathanh.github.io/senior-interview-prep/#q73)

## 2. Ranh giới module

```text
app      → khởi tạo, router, plugin
pages    → ghép tính năng thành màn hình
features → hành động của người dùng (hủy đơn, lọc đơn)
entities → đơn hàng, khách hàng: kiểu, API, hiển thị cơ bản
shared   → UI kit, HTTP client, tiện ích, không biết nghiệp vụ
```

Chỉ import xuống dưới, không import ngang giữa hai feature. Kiểm tra bằng ESLint. Dự án nhỏ chỉ cần `features` và `shared`.

**Lớp API** ánh xạ DTO sang mô hình giao diện:

```ts
interface OrderDto { id: number; total: { amount: number; currency: string }; created_at: string }
export interface Order { id: number; totalText: string; createdAt: Date }

const cache = new Map<string, Intl.NumberFormat>()
function money(amount: number, currency: string): string {
  let format = cache.get(currency)
  if (!format) {
    // Creating Intl formatters is slow, reuse them in long lists.
    format = new Intl.NumberFormat('vi-VN', { style: 'currency', currency })
    cache.set(currency, format)
  }
  return format.format(amount)
}

export const toOrder = (dto: OrderDto): Order => ({
  id: dto.id,
  totalText: money(dto.total.amount, dto.total.currency),
  createdAt: new Date(dto.created_at),
})
```

Ví dụ giả định `amount` theo đơn vị hiển thị. Nếu API trả đơn vị nhỏ nhất thì phải chia theo số chữ số thập phân của loại tiền, vì VND có 0 còn USD có 2.

## 3. Lớp HTTP

Một nơi duy nhất lo: base URL, cookie, header CSRF, timeout, request ID, đổi lỗi thành kiểu nội bộ.

| Phản hồi | Giao diện |
|---|---|
| `401` | Làm mới phiên một lần, rồi về trang đăng nhập và giữ đường dẫn quay lại |
| `403` | Báo không có quyền, không đăng xuất |
| `404` | Trang trống phù hợp |
| `409` | Báo dữ liệu đã đổi, cho tải lại hoặc so sánh |
| `422` | Lỗi cạnh ô nhập |
| `429` | Chờ theo `Retry-After` |
| `5xx`, mất mạng | Cho thử lại, giữ dữ liệu đã nhập |

Chỉ tự động retry với `GET` hoặc request có idempotency key.

**Optimistic update** theo bốn bước: hủy request đang tải, lưu bản cũ, cập nhật ngay, lỗi thì khôi phục và báo người dùng.

**Luyện:** [056](https://giathanh.github.io/senior-interview-prep/#q56) · [057](https://giathanh.github.io/senior-interview-prep/#q57)

## 4. Vite và quy trình build

- **Dev:** phục vụ ESM gốc, chỉ biên dịch file được yêu cầu, HMR thay từng module. **Build:** đóng gói bằng Rolldown từ Vite 8.
- `import.meta.env.VITE_*` được **thay chuỗi lúc build**. Cùng một bản build cho nhiều môi trường thì nạp cấu hình lúc chạy từ `/config.json` hoặc biến do server chèn.
- Tách vendor theo nhịp thay đổi, đừng tách quá nhỏ.
- Proxy dev server tránh CORS ở local. Production vẫn phải cấu hình thật.
- **Monorepo** (pnpm workspace) khi nhiều ứng dụng dùng chung UI kit và kiểu. Cần cache build và quy tắc sở hữu.

**Luyện:** [100](https://giathanh.github.io/senior-interview-prep/#q100) · [102](https://giathanh.github.io/senior-interview-prep/#q102)

## 5. Kiểm thử

| Tầng | Công cụ | Kiểm tra |
|---|---|---|
| Hàm thuần, composable | Vitest | Quy tắc, race condition với fake timer |
| Component | Vue Test Utils hoặc Testing Library | Hiển thị, tương tác, event |
| Component trong trình duyệt thật | Vitest browser mode | Focus, layout |
| Luồng | Playwright | Đăng nhập, đặt hàng |
| Hình ảnh | So ảnh chụp | UI kit |

- Tìm phần tử theo **vai trò và nhãn** như người dùng: `getByRole('button', { name: 'Delete' })`. Test vừa bền vừa kiểm tra accessibility.
- Mock ở mạng bằng MSW, không mock composable của chính mình.
- Mỗi test có Pinia, router và query client riêng.
- Playwright: dùng khẳng định tự chờ như `await expect(locator).toBeVisible()`, không `waitForTimeout`. Đăng nhập một lần rồi dùng lại `storageState`.
- Snapshot lớn thường bị cập nhật mà không ai đọc. Chỉ dùng cho đầu ra nhỏ, ổn định.

**Luyện:** [084](https://giathanh.github.io/senior-interview-prep/#q84) · [085](https://giathanh.github.io/senior-interview-prep/#q85)

## 6. Design system

- Ba tầng token: giá trị gốc (`blue-600`) → ngữ nghĩa (`color-action`) → component. Component chỉ dùng tầng ngữ nghĩa.
- Component gốc: button, field, dialog, toast, table. Có tài liệu, trạng thái và quy tắc dùng.
- Dựa trên thư viện headless để có sẵn accessibility.
- Phiên bản theo semver, có hướng dẫn chuyển đổi khi phá vỡ.
- Đo mức dùng thật để biết component nào nên giữ.

## 7. Đa ngôn ngữ

- Không ghép chuỗi. Dùng tham số và quy tắc số nhiều của ICU hoặc `vue-i18n`.
- Định dạng số, tiền, ngày bằng `Intl`. Sắp xếp tiếng Việt bằng `Intl.Collator('vi')`.
- Tìm không dấu: chuẩn hóa NFD rồi bỏ dấu, xử lý riêng `đ`:

```js
const fold = (s) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
console.log(fold('Đặng Thị Hồng')); // dang thi hong
console.log(['Đà', 'Dung', 'An'].sort(new Intl.Collator('vi').compare)); // [ 'An', 'Dung', 'Đà' ]
```

- Tải bản dịch theo ngôn ngữ, để URL thể hiện ngôn ngữ cho SEO.

## 8. Danh sách, bảng và form phức tạp

- Bảng quản trị: phân trang, lọc, sắp xếp ở **server**, trạng thái trên URL, chọn nhiều trang phải nói rõ phạm vi "đang chọn 20 hay cả 3.400".
- Form lớn: chia bước, lưu nháp, phát hiện xung đột bằng `version` hoặc ETag, cảnh báo khi rời trang.
- Trường động: mỗi dòng có `key` tạo ở client, không dùng index.
- Tải lên file lớn: chia phần, tạm dừng, tiếp tục, hiện tiến độ, hủy được. Dùng presigned URL để không đi qua PHP.

**Luyện:** [064](https://giathanh.github.io/senior-interview-prep/#q64) · [115](https://giathanh.github.io/senior-interview-prep/#q115)

## 9. Micro-frontend và tích hợp với hệ thống cũ

**Micro-frontend** giải quyết vấn đề **tổ chức**: nhiều đội phát hành độc lập. Cái giá là bundle trùng, giao diện lệch, gỡ lỗi khó. Trước đó hãy thử monorepo với ranh giới rõ.

**Đưa Vue vào ứng dụng Blade hoặc CakePHP cũ:**

1. Gắn từng "đảo" Vue vào trang server render, truyền dữ liệu ban đầu qua JSON đã escape.
2. Chuyển theo từng trang có giá trị cao.
3. Cân nhắc **Inertia** khi muốn trải nghiệm SPA mà vẫn dùng route và controller của Laravel. Chọn API riêng khi có app mobile hoặc bên thứ ba cùng dùng.

**Luyện:** [017](https://giathanh.github.io/senior-interview-prep/#q17) · [080](https://giathanh.github.io/senior-interview-prep/#q80) · [090](https://giathanh.github.io/senior-interview-prep/#q90)

## 10. Kiến thức React vừa đủ

- Render là hàm thuần của state. `setState` không đổi giá trị trong lần render hiện tại, dùng dạng hàm `setCount((c) => c + 1)`.
- `useEffect` để đồng bộ với hệ thống ngoài. Tính toán từ props thì làm ngay khi render. Luôn trả hàm dọn dẹp.
- StrictMode ở dev chạy effect hai lần để lộ phần dọn dẹp bị thiếu.
- Đặt lại state khi đổi thực thể bằng `key`.
- React Compiler tự ghi nhớ nhiều chỗ, nên giảm nhu cầu viết `memo`, `useMemo`, `useCallback` bằng tay ở dự án đã bật.
- Server Components chạy trên server, không có state và không gửi mã của mình xuống client.

**Luyện:** [159](https://giathanh.github.io/senior-interview-prep/#q159) · [160](https://giathanh.github.io/senior-interview-prep/#q160) · [161](https://giathanh.github.io/senior-interview-prep/#q161) · [162](https://giathanh.github.io/senior-interview-prep/#q162) · [163](https://giathanh.github.io/senior-interview-prep/#q163) · [164](https://giathanh.github.io/senior-interview-prep/#q164) · [165](https://giathanh.github.io/senior-interview-prep/#q165) · [166](https://giathanh.github.io/senior-interview-prep/#q166)

## 11. Dẫn dắt phần frontend

- Ghi quyết định bằng **ADR** ngắn: bối cảnh, lựa chọn, cái giá.
- Chọn thư viện: còn được bảo trì, kích thước, accessibility, kiểu TypeScript, chi phí gỡ bỏ.
- Chuẩn hoàn thành của một màn hình: đủ bốn trạng thái, bàn phím, mobile, test luồng chính, theo dõi lỗi.
- Nâng cấp phụ thuộc đều đặn từng ít một, rẻ hơn dồn hai năm.

**Luyện:** [087](https://giathanh.github.io/senior-interview-prep/#q87) · [136](https://giathanh.github.io/senior-interview-prep/#q136)

## 12. Câu hỏi đào sâu

**Khi nào không cần framework?** Trang nội dung ít tương tác. HTML từ server cộng một ít JavaScript nhanh và rẻ hơn.

**Chia component tới mức nào?** Tách khi có lý do: dùng lại, có trạng thái riêng, khó đọc, hoặc cần giới hạn vùng render lại. Không tách theo số dòng.

**Backend trả cấu trúc khó dùng thì sao?** Thống nhất hợp đồng trước. Tạm thời ánh xạ ở lớp API. Nhiều client cần khác nhau thì xét BFF.

**Đo chất lượng frontend bằng gì?** Tỷ lệ phiên không lỗi, Web Vitals p75, tỷ lệ hoàn thành luồng chính, thời gian từ merge tới phát hành.

> **English:** "Most state problems go away once server data lives in a query cache and filters live in the URL."

---

[Mục lục](README.md) · Trước: [Trình duyệt, hiệu năng và bảo mật frontend](31-trinh-duyet-hieu-nang.md)
