# MySQL 3: Giao dịch và khóa, thực hành hai phiên

[Mục lục](README.md) · Trước: [MySQL 2: Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md) · Tiếp: [MySQL 4: Vận hành, sự cố và các tình huống](16-mysql-4-van-hanh.md)

Đọc lý thuyết ở [MySQL 2, mục 6](14-mysql-2-index-thiet-ke.md#6-mvcc-isolation-và-khóa). Chương này là phòng thí nghiệm: mở **hai cửa sổ** `mysql` và làm theo. Kết quả ghi ở đây đã chạy trên MySQL 8.0.46, mức REPEATABLE READ.

```sql
CREATE TABLE accounts (id INT PRIMARY KEY, balance INT NOT NULL) ENGINE=InnoDB;
INSERT INTO accounts VALUES (1, 100), (2, 100), (10, 100);
```

## 1. Snapshot và bản mới nhất

| Bước | Phiên A | Phiên B |
|---|---|---|
| 1 | `START TRANSACTION;` | |
| 2 | `SELECT balance FROM accounts WHERE id=1;` → 100 | |
| 3 | | `UPDATE accounts SET balance=50 WHERE id=1;` (tự commit) |
| 4 | `SELECT balance ... WHERE id=1;` → **100** | |
| 5 | `SELECT balance ... WHERE id=1 FOR UPDATE;` → **50** | |
| 6 | `UPDATE accounts SET balance=balance-10 WHERE id=1;` | |
| 7 | `SELECT balance ... WHERE id=1;` → **40** | |

Bước 4 đọc snapshot. Bước 5 đọc bản mới nhất. Sau bước 6, giao dịch thấy thay đổi của chính nó. Đọc thường rồi tính ở ứng dụng sẽ dùng số 100 đã cũ và ghi đè thay đổi của B.

**Bài học:** muốn đọc để ghi thì phải `FOR UPDATE` ngay từ đầu, hoặc để phép tính nằm trong `UPDATE`.

## 2. Lost update và ba cách sửa

```sql
-- 1. Atomic update, check the affected row count
UPDATE accounts SET balance = balance - 30 WHERE id = 1 AND balance >= 30;

-- 2. Pessimistic: others wait until commit
START TRANSACTION;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;
UPDATE accounts SET balance = 70 WHERE id = 1;
COMMIT;

-- 3. Optimistic: no lock while the user is thinking
ALTER TABLE accounts ADD COLUMN version INT NOT NULL DEFAULT 1;
UPDATE accounts SET balance = 60, version = version + 1 WHERE id = 1 AND version = 1; -- 1 row
UPDATE accounts SET balance = 55, version = version + 1 WHERE id = 1 AND version = 1; -- 0 rows: conflict
```

Cách 3 trả 0 dòng thì ứng dụng đọc lại và thử lại, hoặc báo người dùng là dữ liệu đã đổi.

**Lưu ý với PDO MySQL:** số dòng ảnh hưởng mặc định là số dòng **thực sự đổi giá trị**. Cập nhật thành giá trị cũ trả 0. Cột `version` luôn tăng nên tránh được nhầm lẫn này.

**Luyện:** [049](https://giathanh.github.io/senior-interview-prep/#q49) · [050](https://giathanh.github.io/senior-interview-prep/#q50)

## 3. Deadlock

| Bước | Phiên A | Phiên B |
|---|---|---|
| 1 | `START TRANSACTION;` | `START TRANSACTION;` |
| 2 | `UPDATE accounts SET balance=balance-1 WHERE id=1;` | |
| 3 | | `UPDATE accounts SET balance=balance-1 WHERE id=2;` |
| 4 | `UPDATE accounts SET balance=balance+1 WHERE id=2;` (chờ) | |
| 5 | | `UPDATE accounts SET balance=balance+1 WHERE id=1;` → **ERROR 1213** |

InnoDB phát hiện vòng chờ và hủy **cả giao dịch** ít tốn kém hơn. Phiên còn lại đi tiếp.

**Lỗi 1213 và 1205 khác nhau:**

| | 1213 Deadlock | 1205 Lock wait timeout |
|---|---|---|
| Rollback | Toàn bộ giao dịch | Mặc định chỉ **câu lệnh cuối** |
| Xử lý | Chạy lại từ đầu | Phải tự `ROLLBACK` rồi mới chạy lại |

Bỏ qua khác biệt này là để lại giao dịch dở dang đang giữ khóa.

**Cách sửa:** khóa theo thứ tự ID tăng dần, bất kể chiều chuyển tiền:

```sql
START TRANSACTION;
SELECT id, balance FROM accounts WHERE id IN (1, 2) ORDER BY id FOR UPDATE;
UPDATE accounts SET balance = balance - 1 WHERE id = 2;
UPDATE accounts SET balance = balance + 1 WHERE id = 1;
COMMIT;
```

**Luyện:** [051](https://giathanh.github.io/senior-interview-prep/#q51) · [221](https://giathanh.github.io/senior-interview-prep/#q221)

## 4. Gap lock

Bảng có ID 1, 2, 10.

| Bước | Phiên A | Phiên B |
|---|---|---|
| 1 | `START TRANSACTION;` | |
| 2 | `SELECT * FROM accounts WHERE id=5 FOR UPDATE;` → rỗng | |
| 3 | | `INSERT INTO accounts(id,balance) VALUES (7,0);` → **chờ** |
| 4 | | `INSERT INTO accounts(id,balance) VALUES (11,0);` → được |

Dòng 5 không tồn tại, nhưng A khóa **khoảng trống** từ 2 tới 10. Khoảng sau 10 vẫn chèn được.

Gap lock của hai phiên **không xung đột nhau**. Vì vậy hai request cùng "kiểm tra chưa có rồi chèn" đều qua bước 2, rồi cùng chờ nhau ở `INSERT`, dẫn tới deadlock. Cách đúng: có unique index, chèn thẳng và xử lý lỗi trùng.

READ COMMITTED gần như bỏ gap lock, đổi lại chấp nhận đọc không lặp lại được. Nhiều hệ thống tải cao chọn mức này.

**Luyện:** [048](https://giathanh.github.io/senior-interview-prep/#q48) · [127](https://giathanh.github.io/senior-interview-prep/#q127)

## 5. UPDATE không có index khóa rất nhiều

```sql
CREATE TABLE jobs (id INT PRIMARY KEY, queue VARCHAR(20), state VARCHAR(10)) ENGINE=InnoDB;
INSERT INTO jobs VALUES (1,'mail','new'), (2,'pdf','new'), (3,'mail','new');
```

Phiên A chạy `UPDATE jobs SET state='done' WHERE queue='mail'` trong transaction. Phiên B cập nhật job 2 thuộc `pdf` vẫn **phải chờ**, vì ở REPEATABLE READ, A khóa mọi dòng đã quét. Thêm index `(queue)` thì B chạy ngay.

Xem khóa đang giữ:

```sql
SELECT object_name, index_name, lock_type, lock_mode, lock_status, lock_data
FROM performance_schema.data_locks;

SELECT waiting_pid, blocking_pid, waiting_query FROM sys.innodb_lock_waits;
```

## 6. Hàng đợi trong DB

```sql
START TRANSACTION;
SELECT id FROM jobs WHERE state = 'new' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
UPDATE jobs SET state = 'taken' WHERE id = 1;
COMMIT;
```

Nhiều worker cùng chạy sẽ nhận job khác nhau thay vì xếp hàng chờ dòng đầu. Commit ngay sau khi **đánh dấu** nhận việc, rồi mới xử lý. Worker chết thì cần cột `reserved_at` để trả job về.

## 7. Write skew

Quy tắc: luôn còn ít nhất một bác sĩ trực. Hai người cùng xin nghỉ:

```sql
CREATE TABLE doctors (id INT PRIMARY KEY, shift_id INT, on_call TINYINT, KEY (shift_id));
INSERT INTO doctors VALUES (1, 7, 1), (2, 7, 1);
-- Each session: SELECT COUNT(*) ... WHERE shift_id=7 AND on_call=1  -> 2, "safe to leave"
-- then: UPDATE doctors SET on_call=0 WHERE id = <self>
```

Mỗi bên sửa **dòng khác nhau** nên không xung đột, và cuối cùng không còn ai trực. Cách sửa: khóa mọi dòng của ca khi đọc (`FOR UPDATE`), hoặc khóa dòng cha `shifts`, hoặc dùng SERIALIZABLE.

Dạng này xuất hiện ở: đặt phòng trùng giờ, giới hạn số vé mỗi người, ngân sách chung của nhóm.

**Luyện:** [129](https://giathanh.github.io/senior-interview-prep/#q129)

## 8. Giao dịch dài

Tác hại: giữ khóa, giữ undo log làm chậm mọi truy vấn, chặn `ALTER TABLE`, tạo replication lag.

```sql
SELECT trx_id, trx_state, TIMESTAMPDIFF(SECOND, trx_started, NOW()) AS seconds, trx_rows_modified, trx_query
FROM information_schema.innodb_trx ORDER BY trx_started LIMIT 5;
```

Nguyên nhân hay gặp: gọi API trong transaction, quên commit ở nhánh lỗi, tắt autocommit trong công cụ quản trị rồi để đó.

## 9. Kể lại trong phỏng vấn

Khung bốn bước cho mọi câu về đồng thời:
1. **Bất biến** là gì? Ví dụ tồn kho không âm.
2. **Đan xen** nào phá nó? Vẽ hai cột thời gian.
3. **Cơ chế** chặn: một câu `UPDATE`, ràng buộc, khóa, hay phiên bản. Vì sao chọn nó?
4. **Kiểm chứng:** test nhiều tiến trình, theo dõi deadlock và thời gian chờ.

> **English:** "I name the invariant first, then show the interleaving that breaks it, then pick the cheapest mechanism that prevents it."

## 10. Hỏi nhanh

**`SELECT ... FOR SHARE` dùng khi nào?** Cần dòng cha không đổi trong lúc chèn dòng con, nhưng vẫn cho người khác đọc khóa chia sẻ. Hai phiên cùng giữ rồi cùng nâng lên ghi thì deadlock.

**Khóa ngoại có khóa dòng cha không?** Có. Chèn con lấy khóa chia sẻ trên dòng cha, nên cập nhật cha dồn dập có thể tranh chấp.

**`innodb_autoinc_lock_mode` là gì?** Cách cấp số tự tăng. Mặc định 2 từ 8.0, nhanh, số không liên tục.

**Savepoint để làm gì?** Hoàn tác một phần. Deadlock vẫn hủy toàn bộ, kể cả savepoint.

---

[Mục lục](README.md) · Trước: [MySQL 2: Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md) · Tiếp: [MySQL 4: Vận hành, sự cố và các tình huống](16-mysql-4-van-hanh.md)
