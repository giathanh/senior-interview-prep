# Redis, hàng đợi và hệ phân tán

[Mục lục](README.md) · Trước: [Bảo mật ứng dụng](18-bao-mat.md) · Tiếp: [Kiểm thử và chất lượng mã backend](20-kiem-thu.md)

Bổ sung cho [backend, mục 16–20](backend.md#17-queue-retry-và-outbox).

## 1. Redis chạy thế nào

Redis thực thi lệnh trên **một luồng chính**, nên mỗi lệnh là nguyên tử. Mặt trái: một lệnh chậm chặn tất cả.

- Tránh `KEYS *`, `SMEMBERS` tập lớn, `DEL` key khổng lồ. Thay bằng `SCAN`, `SSCAN`, `UNLINK`.
- **Pipeline** gộp nhiều lệnh trong một lượt mạng, không nguyên tử. `MULTI/EXEC` nguyên tử nhưng không rollback khi một lệnh lỗi lúc chạy. **Lua** đọc rồi ghi có điều kiện một cách nguyên tử.

| Kiểu | Dùng cho | Lệnh tiêu biểu |
|---|---|---|
| String | Cache, bộ đếm, khóa | `SET k v NX PX 30000`, `INCR` |
| Hash | Object, giỏ hàng | `HSET`, `HINCRBY` |
| List | Hàng đợi đơn giản | `LPUSH`, `BLMOVE` |
| Set | Tập duy nhất, giao tập | `SADD`, `SINTER` |
| Sorted set | Xếp hạng, việc hẹn giờ, sliding window | `ZADD`, `ZRANGEBYSCORE` |
| Stream | Log sự kiện, consumer group | `XADD`, `XREADGROUP`, `XACK` |
| Bitmap, HyperLogLog | Điểm danh, đếm xấp xỉ số người | `SETBIT`, `PFADD` |

**Độ bền:** RDB chụp định kỳ, có thể mất vài phút. AOF `everysec` mất khoảng một giây. Bật cả hai nếu Redis giữ queue hoặc session.

**Sẵn sàng cao:** Sentinel tự chuyển primary. Cluster chia 16.384 slot, lệnh nhiều key phải cùng slot bằng hash tag `{user:42}`. Sao chép là bất đồng bộ nên failover có thể mất lệnh vừa ghi.

**Luyện:** [230](https://giathanh.github.io/senior-interview-prep/#q230) · [231](https://giathanh.github.io/senior-interview-prep/#q231)

## 2. Các kiểu cache

| Kiểu | Cách hoạt động | Hợp với |
|---|---|---|
| Cache-aside | Ứng dụng tự đọc và nạp | Mặc định |
| Read-through | Lớp cache tự nạp | Thư viện hỗ trợ sẵn |
| Write-through | Ghi cache và DB cùng lúc | Đọc ngay sau ghi nhiều |
| Write-behind | Ghi cache trước, DB sau | Bộ đếm lượt xem, chấp nhận mất |

**Xóa hay cập nhật cache khi ghi?** Xóa. Cập nhật thì hai lần ghi đồng thời có thể để lại giá trị cũ vĩnh viễn.

**Nhiều tầng:** trình duyệt → CDN → bộ nhớ tiến trình → Redis → DB. Mỗi tầng thêm một nơi giữ dữ liệu cũ, nên cần biết cách xóa từng tầng.

**Đặt tên key:** `v3:tenant:7:product:42:vi`. Tăng `v3` khi đổi cấu trúc, tránh mã mới đọc payload cũ sau deploy.

**Đo:** tỷ lệ hit, độ trễ, số key bị đẩy ra. Tỷ lệ hit thấp thì cache chỉ thêm phức tạp.

**Luyện:** [091](https://giathanh.github.io/senior-interview-prep/#q91) · [092](https://giathanh.github.io/senior-interview-prep/#q92) · [199](https://giathanh.github.io/senior-interview-prep/#q199)

## 3. Khóa phân tán

```php
<?php
// Release only if we still own the lock; GET + DEL must be atomic.
const RELEASE_LUA = <<<'LUA'
if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
end
return 0
LUA;

function with_lock(Redis $redis, string $key, int $ttlMs, callable $work): bool
{
    $token = bin2hex(random_bytes(16)); // identifies this owner
    if (! $redis->set($key, $token, ['nx', 'px' => $ttlMs])) {
        return false; // somebody else is working
    }
    try {
        $work();
        return true;
    } finally {
        $redis->eval(RELEASE_LUA, [$key, $token], 1);
    }
}
```

Tiến trình có thể dừng lâu hơn TTL, khóa hết hạn, người khác vào, rồi cả hai cùng ghi. Vì vậy:
- Khóa Redis dùng để **giảm việc trùng**.
- Tính đúng của tiền và kho phải dựa vào DB: unique index, cập nhật có điều kiện, hoặc **fencing token** (số tăng dần, kho dữ liệu từ chối số cũ).

## 4. Chọn hệ thống hàng đợi

| | Mô hình | Điểm mạnh | Điểm yếu |
|---|---|---|---|
| Bảng DB | Queue | Cùng transaction với dữ liệu, không thêm hạ tầng | Tải cao làm nặng DB |
| Redis | Queue | Nhanh, Horizon | Độ bền phụ thuộc cấu hình |
| RabbitMQ | Broker, định tuyến linh hoạt | Exchange, ưu tiên, dead letter | Phải vận hành cụm |
| SQS | Queue được quản lý | Gần như không vận hành | Standard có thể trùng và sai thứ tự, FIFO giới hạn thông lượng |
| Kafka | Log phân vùng | Phát lại, nhiều nhóm đọc độc lập, thông lượng lớn | Vận hành và mô hình phức tạp hơn |

**Queue hay log:** queue giao việc rồi xóa. Log giữ sự kiện, mỗi nhóm đọc tự nhớ vị trí và đọc lại được.

**Kafka cần nắm:** thứ tự chỉ bảo đảm **trong một partition**, nên chọn key theo thực thể cần thứ tự như `order_id`. Số consumer có ích trong một nhóm không vượt số partition. Commit offset sau khi xử lý là at-least-once. Theo dõi consumer lag.

**Luyện:** [116](https://giathanh.github.io/senior-interview-prep/#q116) · [224](https://giathanh.github.io/senior-interview-prep/#q224)

## 5. Bảo đảm giao nhận và thứ tự

| Bảo đảm | Cách đạt | Hậu quả |
|---|---|---|
| At-most-once | Xác nhận trước khi xử lý | Có thể mất |
| At-least-once | Xác nhận sau khi xử lý | Có thể trùng |
| Hiệu quả exactly-once | At-least-once + consumer idempotent | Phải thiết kế |

**Làm consumer idempotent:**

1. Bảng inbox với unique `event_id`, ghi **cùng transaction** với tác dụng.
2. Thao tác tự nhiên idempotent: đặt trạng thái thay vì cộng dồn.
3. Cập nhật có điều kiện theo phiên bản: bỏ qua sự kiện cũ hơn bản đang có.
4. Với dịch vụ ngoài: idempotency key ổn định.

**Sai thứ tự:** mang số phiên bản trong sự kiện, hoặc sự kiện chỉ báo "đơn 42 đã đổi" rồi consumer đọc trạng thái mới nhất.

**Poison message** lỗi mãi sẽ chặn hàng đợi. Giới hạn số lần, đưa vào dead letter queue, cảnh báo và có công cụ chạy lại.

**Luyện:** [094](https://giathanh.github.io/senior-interview-prep/#q94) · [189](https://giathanh.github.io/senior-interview-prep/#q189)

## 6. Vận hành worker

- Khi độ trễ hàng đợi tăng mà CPU thấp: xem worker đang **chờ gì** (API ngoài, khóa DB, kết nối), rồi mới tăng số worker.
- Số worker cần ≈ tốc độ job đến × thời gian mỗi job. 20 job/giây × 0,5 giây là 10 worker bận liên tục, cộng dự phòng.
- **Backpressure:** từ chối sớm hoặc giảm tốc phía tạo job khi hàng đợi quá dài.
- Dừng êm khi nhận SIGTERM: xong job hiện tại rồi thoát, thời gian chờ của hệ thống triển khai phải dài hơn job lâu nhất.

**Luyện:** [029](https://giathanh.github.io/senior-interview-prep/#q29) · [107](https://giathanh.github.io/senior-interview-prep/#q107) · [190](https://giathanh.github.io/senior-interview-prep/#q190) · [220](https://giathanh.github.io/senior-interview-prep/#q220)

## 7. CAP, PACELC và mức nhất quán

- **CAP:** khi mạng bị chia cắt, phải chọn giữa nhất quán và sẵn sàng. Không có lựa chọn bỏ P.
- **PACELC** thêm: khi bình thường, vẫn đánh đổi giữa độ trễ và nhất quán.

| Mức | Ý nghĩa | Ví dụ |
|---|---|---|
| Linearizable | Như thể chỉ có một bản | Trừ kho, số dư |
| Read-your-writes | Thấy thay đổi của chính mình | Vừa sửa hồ sơ |
| Monotonic reads | Không thấy dữ liệu lùi lại | Danh sách thông báo |
| Eventual | Cuối cùng sẽ khớp | Lượt thích, gợi ý |

Chọn theo **từng thao tác**, không theo cả hệ thống.

**Luyện:** [052](https://giathanh.github.io/senior-interview-prep/#q52)

## 8. Saga và 2PC

**2PC** khóa tài nguyên trong lúc chờ mọi bên, coordinator chết thì kẹt. Hiếm dùng giữa các service.

**Saga:** chuỗi transaction cục bộ kèm bù trừ.

| | Choreography | Orchestration |
|---|---|---|
| Điều phối | Service tự phản ứng sự kiện | Một bộ điều phối giữ trạng thái |
| Hợp với | 2–3 bước | Nhiều bước, cần nhìn thấy tiến độ |
| Rủi ro | Khó biết luồng đang ở đâu | Bộ điều phối phình to |

Ví dụ đặt hàng: giữ kho (có hạn) → thu tiền → xác nhận kho. Thu tiền lỗi thì nhả kho. Thu tiền **không rõ kết quả** thì chưa bù, phải tra trạng thái trước.

Xếp bước khó hoàn tác nhất **càng muộn càng tốt**. Hành động bù phải idempotent và retry được.

**Luyện:** [095](https://giathanh.github.io/senior-interview-prep/#q95)

## 9. Microservice: điều kiện và cái giá

**Trước khi tách, cần có:** ranh giới nghiệp vụ rõ, CI/CD tự động, trace, log tập trung và người trực.

- Mỗi service sở hữu dữ liệu riêng. Hai service chung bảng là **distributed monolith**: đủ mọi cái giá, không có lợi ích.
- Cần dữ liệu của nhau: gọi API đồng bộ (dễ lan lỗi) hoặc giữ bản sao cập nhật bằng sự kiện (chấp nhận trễ).
- Độ sẵn sàng nhân lên: gọi nối tiếp 5 service 99,9% còn khoảng 99,5%.
- API gateway lo định tuyến và xác thực chung, không chứa nghiệp vụ. **BFF** ghép dữ liệu cho từng loại client.

**Luyện:** [090](https://giathanh.github.io/senior-interview-prep/#q90)

## 10. Mẫu chịu lỗi, đi vào chi tiết

- **Exponential backoff + full jitter:** `sleep = random(0, min(cap, base × 2^n))`. Không có jitter thì mọi client thử lại cùng lúc.
- **Retry budget:** tổng retry không quá khoảng 10% số request, tránh bão retry.
- **Circuit breaker:** closed → open khi tỷ lệ lỗi vượt ngưỡng → half-open thử vài request. Trạng thái nên chung giữa các máy hoặc chấp nhận từng máy tự học.
- **Deadline propagation:** truyền thời gian còn lại xuống dưới, để service sau không làm việc mà không ai chờ nữa.
- **Load shedding:** quá tải thì từ chối phần ít quan trọng trước.

```php
<?php
function backoff_ms(int $attempt, int $baseMs = 200, int $capMs = 10_000): int
{
    return random_int(0, min($capMs, $baseMs * 2 ** $attempt));
}
$ok = true;
for ($i = 0; $i < 1000; $i++) {
    $ok = $ok && backoff_ms(3) <= 1600 && backoff_ms(20) <= 10_000;
}
var_dump($ok); // true
```

**Luyện:** [096](https://giathanh.github.io/senior-interview-prep/#q96)

## 11. Mở rộng và quan sát backend

**Con số nên nhớ theo bậc độ lớn:** đọc RAM khoảng 100 ns, SSD khoảng 100 µs, Redis cùng vùng dưới 1 ms, truy vấn có index vài ms, gọi xuyên lục địa 100–200 ms.

- Làm ứng dụng **stateless**: session ở Redis, file ở S3, để thêm máy tùy ý.
- p50 cho biết trải nghiệm thường, p95 và p99 cho biết người chịu thiệt. **Không lấy trung bình của các percentile.** Trang gọi 10 API thì khả năng dính một p99 là khoảng 10%.
- **Định luật Amdahl:** phần tuần tự giới hạn tốc độ tối đa, thêm máy không giúp mãi.
- Log có `request_id`, `user_id`, `tenant_id`. Metric không gắn nhãn có quá nhiều giá trị như user ID. Trace cho luồng qua nhiều service (OpenTelemetry).

**Luyện:** [088](https://giathanh.github.io/senior-interview-prep/#q88) · [089](https://giathanh.github.io/senior-interview-prep/#q89) · [097](https://giathanh.github.io/senior-interview-prep/#q97) · [109](https://giathanh.github.io/senior-interview-prep/#q109) · [218](https://giathanh.github.io/senior-interview-prep/#q218)

## 12. Câu hỏi đào sâu

**Redis pub/sub có thay queue được không?** Không. Không có người nghe thì tin mất. Dùng list hoặc stream.

**Đồng hồ các máy lệch nhau ảnh hưởng gì?** Không dùng thời gian máy để quyết định thứ tự. Dùng số phiên bản hoặc offset.

**Outbox hay CDC?** Outbox rõ nghĩa nghiệp vụ, phải viết thêm. CDC như Debezium đọc binlog, không cần đổi mã nhưng lộ cấu trúc bảng. Kết hợp được: CDC đọc bảng outbox.

**Sinh ID không trùng ở nhiều máy?** UUIDv7, ULID hoặc Snowflake. Snowflake cần cấp số máy và xử lý đồng hồ lùi.

> **English:** "I treat the lock as an optimisation and the database constraint as the guarantee."

---

[Mục lục](README.md) · Trước: [Bảo mật ứng dụng](18-bao-mat.md) · Tiếp: [Kiểm thử và chất lượng mã backend](20-kiem-thu.md)
