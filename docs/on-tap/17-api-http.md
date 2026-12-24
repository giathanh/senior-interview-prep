# Mạng, HTTP và thiết kế API

[Mục lục](README.md) · Trước: [MySQL 4: Vận hành, sự cố và các tình huống](16-mysql-4-van-hanh.md) · Tiếp: [Bảo mật ứng dụng](18-bao-mat.md)

Bổ sung cho [backend, mục 5](backend.md#5-một-request-đi-qua-những-đâu).

## 1. Điều gì xảy ra khi gõ một URL

1. Trình duyệt kiểm tra HSTS, cache và service worker.
2. **DNS** phân giải tên qua resolver: root → TLD → máy chủ có thẩm quyền. Kết quả được cache theo TTL.
3. **TCP** bắt tay ba bước (1 RTT). **TLS 1.3** thêm 1 RTT, TLS 1.2 thêm 2 RTT. HTTP/3 chạy trên QUIC, gộp hai việc trong 1 RTT.
4. Request qua CDN, load balancer, reverse proxy tới ứng dụng.
5. Trình duyệt nhận HTML, dựng DOM, tải tài nguyên rồi vẽ.

Khi được hỏi câu này, hãy chọn một đoạn để đi sâu, ví dụ đoạn từ load balancer tới DB.

**TLS bảo vệ gì:** bí mật, toàn vẹn và xác thực máy chủ qua chứng chỉ. Nó không bảo vệ dữ liệu ở hai đầu. Nếu TLS kết thúc ở load balancer thì đoạn sau cần mạng riêng hoặc mã hóa lại.

**TTL của DNS:** trước khi chuyển máy chủ, hạ TTL trước ít nhất một chu kỳ TTL cũ. Một số client vẫn giữ lâu hơn quy định.

## 2. HTTP/1.1, HTTP/2 và HTTP/3

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Truyền | TCP | TCP | QUIC trên UDP |
| Song song | Nhiều kết nối, thường 6 mỗi host | Nhiều stream trên một kết nối | Nhiều stream độc lập |
| Mất gói | Chặn kết nối đó | Chặn **mọi** stream | Chỉ chặn stream bị mất |
| Header | Văn bản | Nén HPACK | Nén QPACK |

Với HTTP/2 trở lên, gộp mọi thứ thành một file lớn hoặc chia nhiều domain không còn lợi. Tách file hợp lý giúp cache tốt hơn.

**Keep-alive:** thời gian giữ kết nối của ứng dụng phía sau nên **dài hơn** của load balancer. Ngược lại sẽ sinh lỗi 502 ngắt quãng, vì load balancer gửi vào kết nối vừa bị đóng.

## 3. Cache HTTP

| Header | Ý nghĩa |
|---|---|
| `max-age=60` | Dùng lại trong 60 giây |
| `s-maxage=300` | Riêng cho cache dùng chung như CDN |
| `no-cache` | Được lưu, nhưng phải hỏi lại server trước khi dùng |
| `no-store` | Không được lưu |
| `private` | Chỉ trình duyệt của người dùng được lưu |
| `stale-while-revalidate=30` | Trả bản cũ trong khi làm mới |
| `Vary: Accept-Language` | Key cache tách theo header này |

**ETag** cho phép trả `304` không kèm nội dung. Nó tiết kiệm băng thông, server vẫn phải tính để biết dữ liệu có đổi không. Kết hợp `If-Match` khi cập nhật thì ETag thành khóa lạc quan qua HTTP: lệch thì trả `412`.

**Luyện:** [217](https://giathanh.github.io/senior-interview-prep/#q217) · [199](https://giathanh.github.io/senior-interview-prep/#q199)

## 4. Thiết kế REST

- Tài nguyên là danh từ số nhiều: `/orders/42/items`. Lồng tối đa hai cấp.
- Hành động không phải CRUD: `POST /orders/42/cancellation` hoặc `POST /orders/42/cancel`. Quan trọng là nhất quán.
- `201` kèm `Location` khi tạo xong. `202` kèm URL theo dõi khi xử lý nền. `204` khi không có nội dung.
- Lỗi theo một định dạng, ví dụ RFC 9457:

```json
{
  "type": "https://api.example.com/problems/out-of-stock",
  "title": "Out of stock",
  "status": 409,
  "detail": "Product 15 has 2 items left",
  "request_id": "0197b6a0-5d6b-7c1e-9d8f-1f2a3b4c5d6e",
  "errors": [{ "field": "items.0.quantity", "code": "max_available", "max": 2 }]
}
```

Client xử lý theo `type` và `code`, không theo câu chữ. Không trả stack trace hoặc câu SQL.

**Tác vụ dài:** `POST /exports` trả `202` và ID, client hỏi `GET /exports/{id}` hoặc nhận webhook. Không giữ request mở nhiều phút.

**PATCH** có hai chuẩn: JSON Merge Patch (`null` là xóa) và JSON Patch (danh sách thao tác). Ghi rõ trong tài liệu đang dùng cái nào.

**Luyện:** [003](https://giathanh.github.io/senior-interview-prep/#q3) · [055](https://giathanh.github.io/senior-interview-prep/#q55) · [057](https://giathanh.github.io/senior-interview-prep/#q57) · [098](https://giathanh.github.io/senior-interview-prep/#q98) · [148](https://giathanh.github.io/senior-interview-prep/#q148)

## 5. Phân trang, lọc và sắp xếp

| | Offset | Cursor |
|---|---|---|
| Nhảy tới trang bất kỳ | Có | Không |
| Trang sâu | Chậm dần | Ổn định |
| Dữ liệu chèn thêm khi đang xem | Trùng hoặc sót | Không bị |
| Hợp với | Trang quản trị | Cuộn vô hạn, đồng bộ dữ liệu |

- Cursor phải gồm cột **phá hòa** như `id`, và được mã hóa mờ để client không phụ thuộc cấu trúc.
- Luôn có giới hạn `per_page` tối đa.
- Chỉ cho lọc và sắp xếp theo **danh sách cột cho phép**, vì vừa là an toàn vừa bảo vệ index.

**Luyện:** [047](https://giathanh.github.io/senior-interview-prep/#q47)

## 6. Versioning và tương thích

**Thay đổi an toàn:** thêm trường tùy chọn, thêm endpoint. **Thay đổi phá vỡ:** xóa hoặc đổi tên trường, đổi kiểu, thêm trường bắt buộc, thêm giá trị enum mà client cũ không xử lý.

1. Ưu tiên mở rộng: thêm `money` bên cạnh `price`, chuyển client dần.
2. Khi buộc phải tách, dùng version trên URL (`/v2`) vì dễ thấy và dễ định tuyến.
3. Đo client nào còn gọi bản cũ theo phiên bản app, thông báo, gửi header `Deprecation` và `Sunset`, rồi mới tắt.

App mobile đã phát hành không thu hồi được, nên hãy giả định bản cũ tồn tại nhiều năm.

**Contract:** viết OpenAPI, sinh kiểu TypeScript cho frontend và kiểm tra phản hồi thật khớp schema trong CI.

**Luyện:** [065](https://giathanh.github.io/senior-interview-prep/#q65)

## 7. REST, GraphQL, gRPC và kênh thời gian thực

| | Hợp với | Khó khăn |
|---|---|---|
| REST | API công khai, cache HTTP | Thừa hoặc thiếu dữ liệu |
| GraphQL | Nhiều client cần hình dạng dữ liệu khác nhau | N+1 ở resolver (cần DataLoader), giới hạn độ sâu và chi phí, phân quyền từng trường, khó cache HTTP |
| gRPC | Nội bộ giữa service, streaming | Trình duyệt cần proxy, khó đọc bằng mắt |

| Thời gian thực | Chọn khi |
|---|---|
| Polling | Chấp nhận trễ vài giây, ít người dùng. Đơn giản nhất |
| SSE | Chỉ server đẩy xuống. Tự kết nối lại, có `Last-Event-ID` |
| WebSocket | Hai chiều, độ trễ thấp như chat hoặc cộng tác |

SSE và WebSocket giữ kết nối lâu, không hợp với worker FPM. Dùng Reverb hoặc dịch vụ riêng. Khi kết nối lại, client phải **tải lại trạng thái hiện tại** vì có thể đã lỡ sự kiện.

**Luyện:** [226](https://giathanh.github.io/senior-interview-prep/#q226)

## 8. Rate limiting

| Thuật toán | Đặc điểm |
|---|---|
| Fixed window | Đơn giản, có thể gấp đôi ở ranh giới hai cửa sổ |
| Sliding window log | Chính xác, tốn bộ nhớ |
| Sliding window counter | Xấp xỉ tốt, rẻ |
| Token bucket | Cho phép bùng nổ ngắn rồi giữ tốc độ trung bình |
| Leaky bucket | Làm phẳng đầu ra, hợp khi gọi đối tác |

Khóa theo người dùng hoặc API key, thêm IP cho endpoint chưa đăng nhập. Trả `429` kèm `Retry-After`. Bộ đếm phải cập nhật nguyên tử bằng Lua hoặc `INCR`. Quyết định trước khi Redis chết thì **mở** (ưu tiên sẵn sàng) hay **đóng** (ưu tiên bảo vệ).

**Luyện:** [093](https://giathanh.github.io/senior-interview-prep/#q93)

## 9. Webhook hai chiều

**Khi nhận:** xác minh chữ ký trên body thô → lưu sự kiện với unique `event_id` → trả `2xx` nhanh → xử lý trong queue. Sự kiện có thể trùng và **sai thứ tự**, nên hãy đọc lại trạng thái từ API của đối tác khi cần chắc chắn.

**Khi gửi:** ký kèm timestamp, timeout ngắn, retry với backoff, cho khách xem lịch sử và gửi lại, chặn SSRF ở URL khách khai báo, hỗ trợ hai secret song song khi xoay khóa.

**Luyện:** [063](https://giathanh.github.io/senior-interview-prep/#q63) · [216](https://giathanh.github.io/senior-interview-prep/#q216)

## 10. Tích hợp bên thứ ba

- Bọc SDK sau interface của mình để đổi được nhà cung cấp và test được.
- Lưu request và response đã che dữ liệu nhạy cảm để đối chất khi có tranh chấp.
- Có trạng thái **không rõ kết quả** và job đối soát hằng ngày.
- Token truy cập được cache và làm mới có khóa, tránh trăm worker cùng làm mới.
- Trước khi báo giá: hỏi sandbox, giới hạn tần suất, SLA, cách xác thực, webhook và mã lỗi.

**Luyện:** [028](https://giathanh.github.io/senior-interview-prep/#q28) · [095](https://giathanh.github.io/senior-interview-prep/#q95) · [096](https://giathanh.github.io/senior-interview-prep/#q96) · [203](https://giathanh.github.io/senior-interview-prep/#q203)

## 11. Câu hỏi đào sâu

**`Cookie` có `SameSite=Lax` đã đủ chống CSRF chưa?** Chặn phần lớn trường hợp POST chéo site. Còn hở khi có `GET` gây thay đổi, hoặc subdomain bị chiếm vì vẫn được coi là cùng site. Giữ thêm token.

**Origin khác site ở đâu?** Origin gồm scheme, host và port. Site là scheme cộng tên miền đăng ký. `app.example.com` và `api.example.com` khác origin, cùng site.

**Preflight xảy ra khi nào?** Khi request không "đơn giản": phương thức như `PUT`, header tùy biến, hoặc `Content-Type: application/json`. Cache bằng `Access-Control-Max-Age`.

**502, 503 và 504?** 502: proxy nhận phản hồi hỏng hoặc bị đóng kết nối. 503: tạm không phục vụ. 504: phía sau trả lời quá chậm.

**`GET` có body được không?** Cú pháp cho phép nhưng nhiều proxy bỏ qua. Tìm kiếm phức tạp thì dùng `POST /search`.

> **English:** "Adding an optional field is safe. Renaming one is a breaking change, so I'd add the new field, migrate the clients, measure usage and only then remove the old one."

---

[Mục lục](README.md) · Trước: [MySQL 4: Vận hành, sự cố và các tình huống](16-mysql-4-van-hanh.md) · Tiếp: [Bảo mật ứng dụng](18-bao-mat.md)
