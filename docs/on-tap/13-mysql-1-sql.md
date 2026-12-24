# MySQL 1: SQL thực hành

[Mục lục](README.md) · Trước: [Laravel 4: Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md) · Tiếp: [MySQL 2: Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md)

Bài luyện SQL là phần gần như chắc chắn có trong phỏng vấn backend. Mọi truy vấn dưới đây dùng chung một bộ dữ liệu, chạy được trên MySQL 8.0 trở lên.

## 1. Dữ liệu mẫu

```sql
CREATE TABLE customers (
  id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, city VARCHAR(50) NULL, referred_by INT NULL
);
CREATE TABLE orders (
  id INT PRIMARY KEY, customer_id INT NOT NULL, status VARCHAR(20) NOT NULL,
  total INT NOT NULL, created_at DATETIME NOT NULL,
  KEY idx_customer_created (customer_id, created_at)
);
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, product VARCHAR(50) NOT NULL,
  quantity INT NOT NULL, price INT NOT NULL, KEY (order_id)
);
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, amount INT NOT NULL, KEY (order_id)
);

INSERT INTO customers VALUES
 (1,'An','Hanoi',NULL),(2,'Binh','Hue',1),(3,'Chi',NULL,1),(4,'Dung','Hanoi',2);
INSERT INTO orders VALUES
 (1,1,'paid',300,'2026-01-05 10:00'),(2,1,'paid',200,'2026-01-20 09:00'),
 (3,2,'pending',150,'2026-01-21 12:00'),(4,1,'cancelled',500,'2026-02-02 08:00'),
 (5,2,'paid',400,'2026-02-10 15:00'),(6,4,'paid',200,'2026-02-11 11:00');
INSERT INTO order_items(order_id,product,quantity,price) VALUES
 (1,'tea',2,100),(1,'cup',1,100),(2,'tea',2,100),(3,'pot',1,150),(5,'pot',2,200),(6,'tea',1,200);
INSERT INTO payments(order_id,amount) VALUES (1,100),(1,200),(2,200),(5,400),(6,200);
```

## 2. Join

| Join | Giữ lại |
|---|---|
| `INNER` | Dòng khớp cả hai bên |
| `LEFT` | Mọi dòng bên trái, bên phải `NULL` nếu không khớp |
| `CROSS` | Mọi tổ hợp |
| Self join | Bảng với chính nó |

MySQL không có `FULL OUTER JOIN`. Ghép `LEFT JOIN` với `UNION ALL` phần chỉ có bên phải.

```sql
-- Every customer with paid revenue, including those without orders
SELECT c.name, COUNT(o.id) AS paid_orders, COALESCE(SUM(o.total), 0) AS revenue
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY revenue DESC, c.id;
-- An 2 500 | Binh 1 400 | Dung 1 200 | Chi 0 0
```

`COUNT(*)` ở đây cho Chi là 1, vì dòng rỗng vẫn là một dòng. `COUNT(o.id)` bỏ qua `NULL` nên đúng.

```sql
-- Self join: customers and who referred them
SELECT c.name, r.name AS referrer
FROM customers c LEFT JOIN customers r ON r.id = c.referred_by ORDER BY c.id;
```

**Luyện:** [046](https://giathanh.github.io/senior-interview-prep/#q46)

## 3. Tránh nhân dòng khi join nhiều bảng con

```sql
-- Wrong for order 1: 2 items x 2 payments = 4 rows, both sums are doubled
SELECT o.id, SUM(i.quantity * i.price) AS items_total, SUM(p.amount) AS paid
FROM orders o JOIN order_items i ON i.order_id = o.id JOIN payments p ON p.order_id = o.id
WHERE o.id = 1 GROUP BY o.id;
-- 1 600 600

-- Right: aggregate each child first
SELECT o.id, i.items_total, p.paid
FROM orders o
JOIN (SELECT order_id, SUM(quantity * price) AS items_total FROM order_items GROUP BY order_id) i ON i.order_id = o.id
JOIN (SELECT order_id, SUM(amount) AS paid FROM payments GROUP BY order_id) p ON p.order_id = o.id
WHERE o.id = 1;
-- 1 300 300
```

`SUM(DISTINCT ...)` không phải cách sửa, vì hai khoản cùng số tiền sẽ bị bỏ một.

**Luyện:** [054](https://giathanh.github.io/senior-interview-prep/#q54)

## 4. NULL và logic ba giá trị

```sql
SELECT NULL = NULL, NULL <> 1, NULL IS NULL, NULL <=> NULL, 1 IN (1, NULL), 2 IN (1, NULL);
-- NULL NULL 1 1 1 NULL

SELECT COUNT(*) FROM customers WHERE city <> 'Hanoi';                    -- 1: Chi is missing
SELECT COUNT(*) FROM customers WHERE city <> 'Hanoi' OR city IS NULL;    -- 2
```

- `WHERE` chỉ giữ dòng cho kết quả **đúng**, nên `NULL` bị loại.
- `NOT IN` với danh sách có `NULL` không trả dòng nào.
- Hàm tổng hợp bỏ qua `NULL`. `AVG` chia cho số giá trị khác `NULL`.
- Unique index cho phép nhiều `NULL`.

## 5. Có và không có

```sql
-- Customers who never placed an order: three ways
SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders); -- safe only if NOT NULL
-- Chi

-- Customers who bought BOTH tea and cup (relational division)
SELECT o.customer_id
FROM orders o JOIN order_items i ON i.order_id = o.id
WHERE i.product IN ('tea', 'cup')
GROUP BY o.customer_id
HAVING COUNT(DISTINCT i.product) = 2;
-- 1
```

## 6. Tổng hợp có điều kiện

```sql
SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
       SUM(status = 'paid') AS paid,
       SUM(status = 'cancelled') AS cancelled,
       SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END) AS revenue,
       ROUND(100 * AVG(status = 'paid'), 1) AS paid_rate
FROM orders GROUP BY month ORDER BY month;
-- 2026-01 2 0 500 66.7
-- 2026-02 2 1 600 66.7
```

**`ONLY_FULL_GROUP_BY`** từ chối cột không nằm trong `GROUP BY` và không phụ thuộc vào nó. Đừng tắt chế độ này, vì kết quả sẽ lấy giá trị ngẫu nhiên.

## 7. Window function

```sql
-- Latest order of each customer
SELECT customer_id, id, status FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC, id DESC) AS rn
  FROM orders o
) t WHERE rn = 1 ORDER BY customer_id;
-- 1 4 cancelled | 2 5 paid | 4 6 paid

-- Share of each order in the customer's total, and days since the previous order
SELECT id, customer_id,
       ROUND(100 * total / SUM(total) OVER (PARTITION BY customer_id), 1) AS pct,
       DATEDIFF(created_at, LAG(created_at) OVER (PARTITION BY customer_id ORDER BY created_at)) AS days_gap
FROM orders ORDER BY customer_id, created_at;

-- Second highest distinct total
SELECT total FROM (SELECT DISTINCT total, DENSE_RANK() OVER (ORDER BY total DESC) AS r FROM orders) t WHERE r = 2;
-- 400
```

Window function chạy **sau** `WHERE`, `GROUP BY`, `HAVING` và trước `ORDER BY`, `LIMIT`. Vì vậy không lọc `rn` trực tiếp trong `WHERE` được.

**Khung mặc định** khi có `ORDER BY` là `RANGE UNBOUNDED PRECEDING`, gộp các dòng **bằng nhau**. Tổng lũy kế theo từng dòng cần `ROWS UNBOUNDED PRECEDING`:

```sql
SELECT id, total,
       SUM(total) OVER (ORDER BY total) AS by_range,
       SUM(total) OVER (ORDER BY total, id ROWS UNBOUNDED PRECEDING) AS by_rows
FROM orders ORDER BY total, id;
-- orders 2 and 6 share total 200: by_range shows 550 for both, by_rows shows 350 then 550
```

**Luyện:** [125](https://giathanh.github.io/senior-interview-prep/#q125)

## 8. CTE và đệ quy

```sql
-- Fill missing days with zero revenue
WITH RECURSIVE days AS (
  SELECT DATE('2026-02-09') AS d
  UNION ALL
  SELECT d + INTERVAL 1 DAY FROM days WHERE d < '2026-02-12'
)
SELECT d, COALESCE(SUM(o.total), 0) AS revenue
FROM days
LEFT JOIN orders o ON o.created_at >= d AND o.created_at < d + INTERVAL 1 DAY AND o.status = 'paid'
GROUP BY d ORDER BY d;
-- 02-09 0 | 02-10 400 | 02-11 200 | 02-12 0

-- Referral chain below customer 1
WITH RECURSIVE chain AS (
  SELECT id, name, 0 AS depth, CAST(name AS CHAR(200)) AS path FROM customers WHERE id = 1
  UNION ALL
  SELECT c.id, c.name, chain.depth + 1, CONCAT(chain.path, ' > ', c.name)
  FROM customers c JOIN chain ON c.referred_by = chain.id
)
SELECT depth, path FROM chain ORDER BY path;
```

`cte_max_recursion_depth` mặc định 1000. Dữ liệu có chu trình phải tự chặn bằng độ sâu hoặc đường đi.

**Luyện:** [124](https://giathanh.github.io/senior-interview-prep/#q124)

## 9. Bài kinh điển: gaps and islands

Tìm chuỗi ngày đăng nhập liên tiếp. Ngày trừ số thứ tự cho cùng một giá trị trong mỗi chuỗi:

```sql
CREATE TABLE logins (user_id INT, day DATE, PRIMARY KEY (user_id, day));
INSERT INTO logins VALUES (1,'2026-01-01'),(1,'2026-01-02'),(1,'2026-01-03'),(1,'2026-01-05'),(1,'2026-01-06');

SELECT user_id, MIN(day) AS start_day, MAX(day) AS end_day, COUNT(*) AS streak
FROM (
  SELECT user_id, day,
         day - INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) DAY AS grp
  FROM logins
) t
GROUP BY user_id, grp ORDER BY streak DESC;
-- 1 2026-01-01 2026-01-03 3
-- 1 2026-01-05 2026-01-06 2
```

**Khoảng thời gian trùng nhau:** hai khoảng `[a, b)` và `[c, d)` trùng khi `a < d AND c < b`. Đây là điều kiện cho bài đặt phòng.

**Luyện:** [123](https://giathanh.github.io/senior-interview-prep/#q123)

## 10. Ghi dữ liệu

```sql
CREATE TABLE counters (name VARCHAR(20) PRIMARY KEY, value INT NOT NULL);

INSERT INTO counters VALUES ('visits', 1) AS new ON DUPLICATE KEY UPDATE value = counters.value + new.value;
INSERT INTO counters VALUES ('visits', 1) AS new ON DUPLICATE KEY UPDATE value = counters.value + new.value;
SELECT value FROM counters WHERE name = 'visits'; -- 2

-- Delete duplicates, keep the smallest id
CREATE TABLE emails (id INT PRIMARY KEY, email VARCHAR(50));
INSERT INTO emails VALUES (1,'a'),(2,'a'),(3,'b'),(4,'a');
DELETE e FROM emails e JOIN emails keep ON keep.email = e.email AND keep.id < e.id;
SELECT GROUP_CONCAT(id ORDER BY id) FROM emails; -- 1,3
```

- `REPLACE INTO` là **xóa rồi chèn**: đổi auto increment, kích hoạt `ON DELETE CASCADE`. Tránh dùng.
- `INSERT IGNORE` nuốt cả lỗi khác như dữ liệu quá dài. Ưu tiên `ON DUPLICATE KEY`.
- `UPDATE ... JOIN` cập nhật theo bảng khác. Chạy `SELECT` với cùng điều kiện trước.

## 11. Hỏi nhanh

**`UNION` khác `UNION ALL`?** `UNION` loại trùng nên tốn thêm công. Mặc định dùng `UNION ALL`.

**`WHERE` khác `HAVING`?** `WHERE` lọc dòng trước khi nhóm, `HAVING` lọc nhóm.

**Subquery hay join?** Bộ tối ưu thường chuyển đổi được. Chọn cách dễ đọc, rồi kiểm tra kế hoạch.

**View có nhanh hơn không?** Không, chỉ là truy vấn đặt tên. MySQL không có materialized view, phải tự làm bảng tổng hợp.

**Stored procedure và trigger?** Hợp khi nhiều ứng dụng dùng chung DB hoặc cần giảm số lượt mạng. Đổi lại khó test, khó quản lý phiên bản. Trigger còn tạo hiệu ứng ẩn.

**`LIMIT` không có `ORDER BY`?** Thứ tự không được bảo đảm, phân trang có thể lặp hoặc sót.

---

[Mục lục](README.md) · Trước: [Laravel 4: Chuyên sâu, kèm CakePHP](12-laravel-4-chuyen-sau.md) · Tiếp: [MySQL 2: Index, thiết kế và NoSQL](14-mysql-2-index-thiet-ke.md)
