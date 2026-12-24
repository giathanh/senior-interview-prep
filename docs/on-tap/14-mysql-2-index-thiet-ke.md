# MySQL 2: Index, thiết kế và NoSQL

[Mục lục](README.md) · Trước: [MySQL 1: SQL thực hành](13-mysql-1-sql.md) · Tiếp: [MySQL 3: Giao dịch và khóa, thực hành hai phiên](15-mysql-3-giao-dich.md)

Bổ sung cho [backend, mục 6, 11, 12 và 15](backend.md#11-index-và-explain). Với vị trí backend, đây là chương nên dành nhiều thời gian nhất.

## 1. Thiết kế bảng

| Dữ liệu | Kiểu nên dùng | Tránh |
|---|---|---|
| Tiền | `BIGINT` theo đơn vị nhỏ nhất hoặc `DECIMAL(19,4)` | `FLOAT`, `DOUBLE` |
| Thời điểm | `DATETIME(6)` theo UTC, hoặc `TIMESTAMP` | `VARCHAR` |
| Trạng thái | `VARCHAR` ngắn hoặc `TINYINT` kèm enum trong mã | `ENUM` khi giá trị hay đổi |
| Cờ và thời điểm | `paid_at DATETIME NULL` | `is_paid` không biết từ lúc nào |
| UUID | `BINARY(16)`, UUIDv7 | `CHAR(36)` với UUIDv4 làm khóa chính |
| Thuộc tính động | `JSON` kèm generated column cho trường cần lọc | Bảng EAV cho mọi thứ |

`TIMESTAMP` đổi theo múi giờ của kết nối và chỉ tới năm 2038. `DATETIME` lưu nguyên giá trị, nên ứng dụng phải thống nhất UTC.

**Chuẩn hóa:** 1NF giá trị nguyên tử, 2NF không phụ thuộc một phần khóa, 3NF không phụ thuộc bắc cầu. Bắt đầu ở 3NF. Lưu dư khi có lý do: **ảnh chụp lịch sử** (giá tại lúc mua, đây không phải trùng lặp) hoặc hiệu năng đọc đã đo được.

**Ràng buộc trong DB** (`NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK`) là chốt cuối khi mã có lỗi. Khóa ngoại thêm chi phí khóa khi ghi, nhưng dữ liệu mồ côi thường tốn kém hơn.

**Luyện:** [053](https://giathanh.github.io/senior-interview-prep/#q53) · [185](https://giathanh.github.io/senior-interview-prep/#q185) · [223](https://giathanh.github.io/senior-interview-prep/#q223) · [232](https://giathanh.github.io/senior-interview-prep/#q232)

## 2. InnoDB lưu dữ liệu thế nào

- Dữ liệu nằm trong **page 16 KB**, sắp theo khóa chính.
- **Buffer pool** giữ page trong RAM. Đây là tham số quan trọng nhất, thường 60–75% RAM của máy chỉ chạy DB.
- **Redo log** ghi thay đổi trước khi ghi page (write-ahead), giúp phục hồi sau sập máy.
- **Undo log** giữ bản cũ cho rollback và MVCC.
- **Binlog** ghi thay đổi ở mức logic, dùng cho replication và khôi phục theo thời điểm.

`innodb_flush_log_at_trx_commit=1` cùng `sync_binlog=1` là mức bền nhất. Đặt `2` nhanh hơn nhưng có thể mất khoảng một giây giao dịch khi máy sập.

**UUIDv4 làm khóa chính** chèn vào vị trí ngẫu nhiên, gây tách page và làm phình mọi index phụ. UUIDv7 tăng theo thời gian nên giảm hẳn vấn đề này. Một mẫu phổ biến là `BIGINT` nội bộ kèm UUID công khai.

## 3. Index nâng cao

- **Covering index:** index chứa mọi cột cần đọc, `EXPLAIN` hiện `Using index`, không phải tra lại bảng.
- **Index condition pushdown:** lọc ngay trên index trước khi đọc dòng, hiện `Using index condition`.
- **Prefix index** `(email(20))` tiết kiệm chỗ nhưng không sắp xếp hoặc covering được.
- **Functional index** (từ 8.0.13): `CREATE INDEX i ON users ((LOWER(email)))`. Truy vấn phải viết đúng biểu thức.
- **Descending index** có ích khi trộn chiều sắp xếp: `(a ASC, b DESC)`.
- **Invisible index:** ẩn index để kiểm tra trước khi xóa thật.
- **Multi-valued index** cho mảng trong JSON, dùng với `MEMBER OF`.

**Selectivity:** cột có nhiều giá trị khác nhau thì index lọc tốt. Index riêng trên cột `status` ba giá trị hiếm khi có ích, nhưng `status` đứng trong index ghép thì vẫn tốt.

**Partial index** không có trong MySQL. Cách thay là generated column, ví dụ ép duy nhất với bản ghi chưa xóa mềm:

```sql
CREATE TABLE members (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL,
  deleted_at DATETIME NULL,
  -- NULL never collides in a unique index, so deleted rows are ignored
  active_email VARCHAR(191) AS (IF(deleted_at IS NULL, email, NULL)) STORED,
  UNIQUE KEY uq_members_active_email (active_email)
);
```

**Luyện:** [043](https://giathanh.github.io/senior-interview-prep/#q43) · [044](https://giathanh.github.io/senior-interview-prep/#q44) · [045](https://giathanh.github.io/senior-interview-prep/#q45) · [232](https://giathanh.github.io/senior-interview-prep/#q232)

## 4. Tối ưu truy vấn có phương pháp

1. Tìm truy vấn tốn nhất theo **tổng thời gian**, không chỉ truy vấn chậm nhất: slow log với `pt-query-digest`, hoặc `sys.statement_analysis`.
2. Chạy `EXPLAIN ANALYZE` với dữ liệu giống production. Bảng 100 dòng ở local không nói lên gì. Lệnh này **chạy thật** truy vấn.
3. So số dòng ước lượng với thực tế. Lệch lớn thì `ANALYZE TABLE` hoặc tạo histogram cho cột không có index.
4. Sửa truy vấn hoặc index, đo lại, theo dõi sau phát hành.

| Dấu hiệu trong EXPLAIN | Ý nghĩa |
|---|---|
| `type: ALL` | Quét cả bảng |
| `type: index` | Quét cả index, vẫn có thể chậm |
| `type: range`, `ref`, `eq_ref`, `const` | Tốt dần |
| `Using filesort` | Phải sắp xếp, không nhất thiết ghi đĩa |
| `Using temporary` | Bảng tạm, hay gặp với `GROUP BY` khác thứ tự index |

**Thuật toán join:** nested loop cần index ở bảng trong. Hash join (từ 8.0.18) dùng khi không có index phù hợp. Thấy hash join trên bảng lớn thường nghĩa là thiếu index.

**OR trên hai cột** khó dùng index tốt. Tách thành `UNION ALL` hai truy vấn rồi loại trùng.

**COUNT(\*)** trên InnoDB phải duyệt index. Giao diện thường chỉ cần "còn trang sau không", tức là lấy thêm một dòng.

**Luyện:** [047](https://giathanh.github.io/senior-interview-prep/#q47) · [054](https://giathanh.github.io/senior-interview-prep/#q54)

## 5. Window function và CTE

```sql
-- Top 3 orders per customer, ties broken by id
WITH ranked AS (
  SELECT id, customer_id, total,
         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY total DESC, id) AS rn
  FROM orders
)
SELECT id, customer_id, total FROM ranked WHERE rn <= 3;

-- Daily revenue, running total and change from the previous day
SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY day) AS running_total,
       revenue - LAG(revenue) OVER (ORDER BY day) AS change_from_previous
FROM (
  SELECT DATE(created_at) AS day, SUM(total) AS revenue
  FROM orders WHERE status = 'paid' GROUP BY DATE(created_at)
) d
ORDER BY day LIMIT 5;

-- Category tree with a depth guard
WITH RECURSIVE tree AS (
  SELECT id, parent_id, name, 1 AS depth FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.parent_id, c.name, t.depth + 1
  FROM categories c JOIN tree t ON c.parent_id = t.id
  WHERE t.depth < 10
)
SELECT * FROM tree ORDER BY depth, id;
```

`ROW_NUMBER` đánh số không trùng. `RANK` cho đồng hạng rồi nhảy số. `DENSE_RANK` đồng hạng không nhảy số.

**Luyện:** [125](https://giathanh.github.io/senior-interview-prep/#q125) · [046](https://giathanh.github.io/senior-interview-prep/#q46)

## 6. MVCC, isolation và khóa

Mỗi dòng có ID giao dịch sửa cuối và con trỏ tới undo log. Giao dịch đọc dùng **read view** để biết bản nào nhìn thấy được, nên đọc không chặn ghi.

- REPEATABLE READ tạo read view ở lần đọc nhất quán **đầu tiên**. READ COMMITTED tạo lại ở **mỗi câu lệnh**.
- Giao dịch mở lâu buộc InnoDB giữ undo log, làm mọi truy vấn chậm dần. Theo dõi *history list length*.

| Loại khóa | Khóa gì |
|---|---|
| Record lock | Một mục index |
| Gap lock | Khoảng trống giữa hai mục, chặn chèn |
| Next-key lock | Record cộng gap phía trước, mặc định ở REPEATABLE READ |
| Insert intention | Ý định chèn vào một gap |
| Metadata lock | Cấu trúc bảng, `ALTER` phải chờ mọi giao dịch đang dùng bảng |

**Metadata lock là nguyên nhân sự cố hay bị bỏ sót:** một giao dịch quên commit giữ bảng, `ALTER TABLE` xếp hàng chờ, và mọi truy vấn **sau đó** xếp hàng sau `ALTER`. Đặt `lock_wait_timeout` thấp trước khi chạy migration.

`FOR UPDATE SKIP LOCKED` cho hàng đợi trong DB, `NOWAIT` để báo lỗi ngay. **Write skew** (hai bác sĩ cùng xin nghỉ, mỗi người thấy còn người kia trực) không bị chặn bởi khóa trên dòng mình sửa. Cần khóa một dòng chung hoặc dùng SERIALIZABLE.

**Luyện:** [048](https://giathanh.github.io/senior-interview-prep/#q48) · [049](https://giathanh.github.io/senior-interview-prep/#q49) · [050](https://giathanh.github.io/senior-interview-prep/#q50) · [051](https://giathanh.github.io/senior-interview-prep/#q51) · [129](https://giathanh.github.io/senior-interview-prep/#q129)

## 7. Replication

- Mặc định **bất đồng bộ**: primary không chờ replica, sập máy có thể mất giao dịch cuối. **Semi-sync** chờ ít nhất một replica đã nhận.
- **Lag** đến từ giao dịch lớn, `ALTER` dài, replica yếu. Người dùng vừa lưu xong lại không thấy dữ liệu là triệu chứng điển hình.
- Cách xử lý lag: đọc từ primary sau khi ghi, chờ đúng GTID, hoặc hiển thị ngay dữ liệu vừa gửi.
- Replica **không phải bản sao lưu**. `DROP TABLE` được sao chép ngay sang replica.
- **Failover** cần xử lý kết nối cũ, tránh hai primary và chấp nhận mất phần chưa sao chép.

**Luyện:** [052](https://giathanh.github.io/senior-interview-prep/#q52) · [097](https://giathanh.github.io/senior-interview-prep/#q97) · [114](https://giathanh.github.io/senior-interview-prep/#q114)

## 8. Partition, archive và sharding

**Partition** hợp nhất cho việc **xóa dữ liệu cũ**: `DROP PARTITION` gần như tức thì, thay cho `DELETE` hàng triệu dòng. Hạn chế: mọi unique key phải chứa cột partition, không dùng được khóa ngoại, truy vấn không lọc theo cột partition phải quét mọi phần.

**Xóa nhiều dòng** thì chia lô theo khóa chính, mỗi lô vài nghìn dòng, nghỉ theo replication lag.

**Sharding:** chọn shard key có mặt trong phần lớn truy vấn và phân tán đều, thường là tenant hoặc user. Phải trả lời trước: tenant quá lớn xử lý sao, truy vấn xuyên shard thế nào, chuyển shard ra sao, sinh ID toàn cục bằng gì.

## 9. Đổi schema trên bảng lớn

| Thuật toán | Đặc điểm |
|---|---|
| `INSTANT` | Chỉ sửa metadata. Thêm cột, đổi giá trị mặc định |
| `INPLACE` | Dựng lại trong engine, thường vẫn cho ghi. Thêm index phụ |
| `COPY` | Sao chép cả bảng, chặn ghi. Đổi kiểu cột |

Luôn ghi rõ `ALTER TABLE ... , ALGORITHM=INSTANT` để MySQL **báo lỗi** thay vì âm thầm chọn cách chậm. Trường hợp cần `COPY` trên bảng lớn thì dùng `gh-ost` hoặc `pt-online-schema-change`.

**Luyện:** [104](https://giathanh.github.io/senior-interview-prep/#q104) · [105](https://giathanh.github.io/senior-interview-prep/#q105) · [183](https://giathanh.github.io/senior-interview-prep/#q183)

## 10. Kết nối, sao lưu và vận hành

- Tổng kết nối = số máy × worker FPM + queue worker + cron. Vượt `max_connections` thì cân nhắc ProxySQL hoặc RDS Proxy. Tăng `max_connections` tùy tiện gây hết RAM.
- Sao lưu vật lý (XtraBackup) nhanh cho DB lớn. `mysqldump --single-transaction` cho DB nhỏ. Cộng binlog để khôi phục theo thời điểm.
- Bản sao lưu chưa từng khôi phục thử thì coi như chưa có. Diễn tập định kỳ và đo RTO thật.
- Theo dõi: thời gian truy vấn p95, số kết nối đang chạy, lag, tỷ lệ hit của buffer pool, deadlock, dung lượng đĩa.

**Luyện:** [119](https://giathanh.github.io/senior-interview-prep/#q119) · [222](https://giathanh.github.io/senior-interview-prep/#q222)

## 11. NoSQL: chọn khi nào

| Loại | Ví dụ | Hợp với | Cái giá |
|---|---|---|---|
| Document | MongoDB | Tài liệu đọc trọn gói, cấu trúc thay đổi | Join yếu, dễ trùng dữ liệu |
| Key-value | Redis, DynamoDB | Tra theo khóa với độ trễ thấp | Phải biết trước cách truy vấn |
| Wide-column | Cassandra | Ghi rất lớn, theo chuỗi thời gian | Không join, nhất quán tùy mức |
| Search | Elasticsearch, OpenSearch | Tìm toàn văn, lọc nhiều chiều | Trễ index, không làm nguồn sự thật |

**MongoDB cần nắm:**
- **Nhúng** khi dữ liệu con ít, đọc cùng cha và không lớn vô hạn. **Tham chiếu** khi con nhiều hoặc dùng chung. Một document tối đa 16 MB.
- Quy tắc index ghép **ESR**: Equality, Sort, Range.
- Có transaction nhiều document từ bản 4.0, nhưng cần dùng thường xuyên là dấu hiệu mô hình chưa hợp.
- `writeConcern: majority` để không mất ghi khi đổi primary.
- Aggregation pipeline: đặt `$match` và `$project` càng sớm càng tốt.

**PostgreSQL khác MySQL:** partial index, GIN cho JSONB, `RETURNING`, DDL nằm trong transaction, `EXCLUDE` constraint chống trùng lịch. MVCC giữ bản cũ ngay trong bảng nên cần `VACUUM`. Mỗi kết nối là một tiến trình nên thường cần PgBouncer.

**Luyện:** [185](https://giathanh.github.io/senior-interview-prep/#q185) · [225](https://giathanh.github.io/senior-interview-prep/#q225)

## 12. Câu hỏi đào sâu

**`DELETE`, `TRUNCATE`, `DROP` khác gì?** `DELETE` theo dòng, rollback được. `TRUNCATE` là DDL, tự commit, đặt lại auto increment. `DROP` xóa cả bảng.

**`CHAR` và `VARCHAR`?** `CHAR` độ dài cố định, hợp mã có độ dài không đổi. `VARCHAR` lưu thêm độ dài.

**`INNER JOIN` và `EXISTS`?** `EXISTS` chỉ hỏi có hay không nên không nhân dòng.

**Vì sao thêm index mà ghi chậm hẳn?** Mỗi lần ghi phải cập nhật mọi index, và index vượt RAM thì sinh đọc ngẫu nhiên từ đĩa.

**Auto increment có hở số không?** Có, khi rollback hoặc chèn trùng. Không dùng làm số hóa đơn liên tục.

**Đếm số dư bằng `SUM` hay cột lưu sẵn?** Sổ cái là nguồn sự thật, cột số dư là bản tính sẵn, cập nhật cùng transaction và đối soát định kỳ.

> **English:** "I start from the slow query log, sorted by total time. Then I compare estimated and actual rows in EXPLAIN ANALYZE before I touch any index."

---

[Mục lục](README.md) · Trước: [MySQL 1: SQL thực hành](13-mysql-1-sql.md) · Tiếp: [MySQL 3: Giao dịch và khóa, thực hành hai phiên](15-mysql-3-giao-dich.md)
