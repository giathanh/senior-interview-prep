# MySQL 4: Vận hành, sự cố và các tình huống

[Mục lục](README.md) · Trước: [MySQL 3: Giao dịch và khóa, thực hành hai phiên](15-mysql-3-giao-dich.md) · Tiếp: [Mạng, HTTP và thiết kế API](17-api-http.md)

Phần này trả lời loại câu "production đang chậm, bạn làm gì". Ưu tiên thứ tự điều tra hơn là thuộc tham số.

## 1. DB đang chậm: 10 phút đầu

1. **Phạm vi:** mọi truy vấn hay một loại? Bắt đầu lúc nào? Vừa deploy, chạy migration hay có chiến dịch?
2. **Đang chạy gì:**

```sql
SELECT id, user, time, state, LEFT(info, 80) AS query
FROM information_schema.processlist
WHERE command <> 'Sleep' ORDER BY time DESC LIMIT 10;
```

3. **Đọc cột `state`:** `Waiting for table metadata lock` là do DDL hoặc giao dịch treo. Nhiều truy vấn giống nhau là thiếu index hoặc cache vừa hết hạn.
4. **Có ai chặn không:** `sys.innodb_lock_waits`.
5. **Tài nguyên:** CPU, IOPS, dung lượng, số kết nối.
6. **Giảm thiệt hại:** `KILL QUERY id`, tắt tính năng, rollback bản vừa phát hành, giới hạn tần suất.
7. Ghi lại bằng chứng **trước** khi kill hoặc restart.

`KILL` một giao dịch lớn khiến nó rollback, có thể lâu hơn cả thời gian đã chạy. Khởi động lại DB không giúp, vì rollback tiếp tục sau khi lên.

**Luyện:** [132](https://giathanh.github.io/senior-interview-prep/#q132) · [205](https://giathanh.github.io/senior-interview-prep/#q205)

## 2. Tìm truy vấn tốn kém

```sql
SELECT LEFT(digest_text, 80) AS query, count_star AS calls,
       ROUND(sum_timer_wait / 1e12, 1) AS total_s,
       ROUND(avg_timer_wait / 1e9, 1) AS avg_ms,
       ROUND(sum_rows_examined / NULLIF(sum_rows_sent, 0)) AS examined_per_row
FROM performance_schema.events_statements_summary_by_digest
WHERE schema_name = DATABASE()
ORDER BY sum_timer_wait DESC LIMIT 10;
```

Truy vấn 5 ms chạy 2 triệu lần tốn hơn truy vấn 3 giây chạy 10 lần. `examined_per_row` lớn nghĩa là đọc nhiều bỏ nhiều, thường thiếu index.

Index thừa và index chưa dùng:

```sql
SELECT table_name, redundant_index_name, dominant_index_name FROM sys.schema_redundant_indexes LIMIT 5;
SELECT object_name, index_name FROM sys.schema_unused_indexes LIMIT 5;
```

Thống kê đặt lại khi restart. Báo cáo cuối tháng có thể cần index mà hôm nay chưa dùng. Hãy `ALTER TABLE ... ALTER INDEX i INVISIBLE` một thời gian trước khi xóa.

**Luyện:** [043](https://giathanh.github.io/senior-interview-prep/#q43) · [044](https://giathanh.github.io/senior-interview-prep/#q44) · [045](https://giathanh.github.io/senior-interview-prep/#q45)

## 3. Tình huống thường gặp

| Triệu chứng | Nguyên nhân hay gặp | Hướng xử lý |
|---|---|---|
| `Too many connections` | Tăng số máy PHP, kết nối ngủ, truy vấn chậm giữ kết nối | Tính tổng, sửa truy vấn chậm, thêm proxy |
| Truy vấn bỗng chậm dù mã không đổi | Dữ liệu vượt buffer pool, thống kê cũ, bộ tối ưu đổi kế hoạch | `ANALYZE TABLE`, so `EXPLAIN` |
| `Lock wait timeout` hàng loạt | Một giao dịch dài | Tìm kẻ chặn, rút ngắn giao dịch |
| Replica trễ tăng dần | Giao dịch lớn, bảng thiếu khóa chính, replica yếu | Chia lô, thêm khóa chính, tăng worker song song |
| Đĩa đầy | Binlog, bảng tạm, log | Giảm hạn giữ binlog, **không** xóa file binlog bằng tay |
| CPU 100% | Truy vấn đọc nhiều trong RAM | Xem danh sách tốn kém ở mục 2 |
| `MySQL server has gone away` | Kết nối nhàn rỗi, gói quá lớn, server restart | Kết nối lại, `max_allowed_packet` |

**Luyện:** [222](https://giathanh.github.io/senior-interview-prep/#q222)

## 4. Xóa và cập nhật hàng loạt

```sql
-- Repeat from application code until 0 rows are affected.
DELETE FROM audit_logs
WHERE created_at < '2025-01-01'
ORDER BY id
LIMIT 5000;
```

- Mỗi lô một transaction, nghỉ giữa các lô, dừng khi replica trễ quá ngưỡng.
- Có index cho cột lọc, nếu không mỗi lô quét lại từ đầu. Bảng lớn thì đi theo khoảng khóa chính.
- `DELETE` không trả dung lượng cho hệ điều hành. `OPTIMIZE TABLE` dựng lại bảng, cần chỗ trống tương đương.
- Xóa phần lớn bảng thì tạo bảng mới chứa phần giữ lại rồi `RENAME TABLE` nhanh hơn, nếu xử lý được dữ liệu ghi trong lúc chuyển.
- Dữ liệu theo thời gian thì partition theo tháng từ đầu.

## 5. Đổi schema: kịch bản thật

**Đổi tên cột `phone` thành `phone_number` ở bảng 50 triệu dòng:**

| Lần phát hành | DB | Mã |
|---|---|---|
| 1 | Thêm `phone_number` nullable, `ALGORITHM=INSTANT` | Ghi cả hai, đọc `phone` |
| 2 | Backfill theo lô, đối chiếu số dòng lệch | Không đổi |
| 3 | | Đọc `phone_number`, vẫn ghi cả hai |
| 4 | | Chỉ ghi `phone_number` |
| 5 | Xóa `phone` | |

Trước mỗi `ALTER`: đặt `SET lock_wait_timeout = 5` để không chặn cả bảng khi có giao dịch dài, rồi thử lại nếu không lấy được khóa.

**Thêm cột `NOT NULL`:** thêm nullable, backfill, kiểm tra không còn `NULL`, rồi đổi ràng buộc. Bước cuối dựng lại bảng nên cần công cụ online với bảng lớn.

**Thêm unique index:** tìm và xử lý dữ liệu trùng trước, chặn nguồn sinh trùng, rồi mới tạo.

**Luyện:** [104](https://giathanh.github.io/senior-interview-prep/#q104) · [105](https://giathanh.github.io/senior-interview-prep/#q105)

## 6. Sao lưu và khôi phục

- **RPO** là lượng dữ liệu chấp nhận mất, **RTO** là thời gian chấp nhận ngừng.
- Full hằng ngày cộng binlog liên tục cho phép khôi phục tới từng thời điểm.

**Lỡ chạy `DELETE` thiếu `WHERE`:**

1. Dừng ghi vào bảng, ghi lại thời điểm và vị trí binlog.
2. Khôi phục bản full sang **máy khác**.
3. Phát lại binlog tới ngay trước câu lệnh sai.
4. Chép riêng bảng bị mất về, đối chiếu với dữ liệu mới phát sinh.
5. Viết postmortem: ai cần quyền ghi trực tiếp, vì sao không có bước duyệt.

Phòng ngừa: tài khoản đọc riêng, `sql_safe_updates`, chạy `SELECT COUNT(*)` trước, bọc transaction khi sửa tay.

**Luyện:** [119](https://giathanh.github.io/senior-interview-prep/#q119)

## 7. Tham số đáng biết

| Tham số | Ý nghĩa |
|---|---|
| `innodb_buffer_pool_size` | Bộ nhớ đệm dữ liệu và index |
| `innodb_redo_log_capacity` | Nhỏ quá thì ghi nhiều bị khựng |
| `max_connections` | Mỗi kết nối tốn RAM cho bộ đệm riêng |
| `long_query_time` | Ngưỡng slow log |
| `sql_mode` | Giữ chế độ nghiêm ngặt |
| `transaction_isolation` | Mức cô lập |
| `binlog_expire_logs_seconds` | Hạn giữ binlog |

Không chép cấu hình trên mạng. Đổi một tham số, đo, rồi mới đổi tiếp.

## 8. Collation và tiếng Việt

```sql
SELECT 'a' = 'á' COLLATE utf8mb4_0900_ai_ci AS ai_ci,       -- 1
       'a' = 'á' COLLATE utf8mb4_0900_as_cs AS as_cs,       -- 0
       'đ' = 'd' COLLATE utf8mb4_0900_ai_ci AS d_0900,      -- 1
       'đ' = 'd' COLLATE utf8mb4_unicode_ci AS d_unicode; -- 0
```

- `ai` là bỏ qua dấu, `ci` là không phân biệt hoa thường. Unique index trên cột `ai_ci` coi `Lan` và `Lân` là **trùng nhau**.
- `đ` và `d` bằng nhau ở `0900_ai_ci` nhưng khác nhau ở `unicode_ci`. Đổi collation có thể làm dữ liệu cũ vi phạm unique.
- Join hai cột khác collation gây lỗi hoặc mất index. Thống nhất từ đầu.
- Email, mã, token dùng `_bin` hoặc `ascii_bin`.

## 9. Lên phiên bản

MySQL 8.0 hết vòng đời tháng 4/2026. Từ 8.0 lên 8.4 LTS rồi mới lên 9.7 LTS. Các bước: chạy `util.checkForServerUpgrade()` của MySQL Shell, thử với bản sao dữ liệu thật, so kế hoạch của các truy vấn chính, nâng replica trước, rồi chuyển primary.

Điểm cần kiểm tra ở 8.4: plugin `mysql_native_password` bị tắt mặc định, nên client cũ không đăng nhập được. Cú pháp `MASTER/SLAVE` bị bỏ, thay bằng `SOURCE/REPLICA`.

## 10. Bộ câu hỏi tình huống

**Endpoint báo cáo 40 giây.** Xem kế hoạch, thêm index hoặc viết lại. Vẫn nặng thì tổng hợp trước theo ngày, chạy trên replica, hoặc xuất bất đồng bộ.

**Bảng 500 triệu dòng, làm gì?** Hỏi trước: đọc theo mẫu nào, dữ liệu cũ có cần không? Archive hoặc partition thường đủ. Sharding là bước cuối.

**Chọn khóa chính cho bảng mới?** `BIGINT` tự tăng nội bộ, cộng UUID công khai nếu lộ ra ngoài.

**Vì sao không chọn `SELECT *`?** Mất covering index, tốn băng thông, kéo cột lớn, và vỡ khi thêm cột.

**Có nên để logic trong DB?** Ràng buộc toàn vẹn thì có. Quy tắc nghiệp vụ hay đổi thì để trong mã.

> **English:** "First I find out whether one query or everything is slow. Then I check for blockers, stop the bleeding, and only then look for the root cause."

---

[Mục lục](README.md) · Trước: [MySQL 3: Giao dịch và khóa, thực hành hai phiên](15-mysql-3-giao-dich.md) · Tiếp: [Mạng, HTTP và thiết kế API](17-api-http.md)
