# Node.js và NestJS cho backend

[Mục lục](README.md) · Trước: [Kiểm thử và chất lượng mã backend](20-kiem-thu.md) · Tiếp: [HTML, CSS và khả năng tiếp cận](22-html-css.md)

Vị trí thiên về PHP nên chương này tập trung vào khác biệt mô hình và lỗi production. Phần ngôn ngữ xem [JavaScript](24-js-2-chuyen-sau.md) và [TypeScript](26-typescript.md).

## 1. Khác PHP ở đâu

| | PHP-FPM | Node.js |
|---|---|---|
| Đơn vị xử lý | Một tiến trình một request | Một tiến trình nhiều request |
| Chờ I/O | Worker đứng chờ | Event loop phục vụ request khác |
| Tính toán nặng | Chỉ chậm request đó | **Chặn mọi request** |
| State toàn cục | Mất sau request | Dùng chung, dễ rò giữa người dùng |
| Lỗi không bắt | Hỏng một request | Có thể dừng cả tiến trình |

Chọn Node cho nhiều kết nối chờ như realtime, BFF, streaming. Chọn PHP cho CRUD và nghiệp vụ khi đội đã mạnh PHP. Tốc độ ngôn ngữ hiếm khi là lý do đúng.

## 2. Event loop của Node

```text
timers → pending callbacks → poll (I/O) → check (setImmediate) → close
     giữa mỗi callback: process.nextTick, rồi microtask của Promise
```

- DNS lookup, file system và một số hàm crypto chạy trên **thread pool** của libuv, mặc định 4 luồng (`UV_THREADPOOL_SIZE`). Băm mật khẩu dồn dập có thể làm nghẽn cả đọc file.
- Socket mạng dùng cơ chế của hệ điều hành, không tốn luồng.
- Phát hiện event loop bị chặn: `perf_hooks.monitorEventLoopDelay()`, theo dõi p99, rồi lấy CPU profile.
- Thủ phạm hay gặp: `JSON.parse` payload lớn, regex lùi bùng nổ, vòng lặp trên mảng lớn, hàm `*Sync`.

```js
import { monitorEventLoopDelay } from 'node:perf_hooks';

const histogram = monitorEventLoopDelay({ resolution: 10 });
histogram.enable();
await new Promise((r) => setTimeout(r, 50));
const end = Date.now() + 200;
while (Date.now() < end) {} // simulates CPU-bound work on the main thread
await new Promise((r) => setTimeout(r, 50));
histogram.disable();
console.log(histogram.max / 1e6 > 100); // true: other requests waited this long
```

**Luyện:** [139](https://giathanh.github.io/senior-interview-prep/#q139) · [140](https://giathanh.github.io/senior-interview-prep/#q140)

## 3. Bất đồng bộ đúng cách

**Giới hạn song song.** `Promise.all` với 10.000 phần tử mở 10.000 kết nối cùng lúc:

```js
async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++; // safe: no await between read and increment
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

let active = 0, peak = 0;
const out = await mapLimit([1, 2, 3, 4, 5], 2, async (n) => {
  peak = Math.max(peak, ++active);
  await new Promise((r) => setTimeout(r, 5));
  active--;
  return n * 2;
});
console.log(out, peak); // [ 2, 4, 6, 8, 10 ] 2
```

- Race condition **vẫn có** dù một luồng: giữa hai `await`, request khác có thể sửa cùng dữ liệu.
- `Promise.race` không hủy bên thua. Truyền `AbortSignal` để dừng thật.
- `unhandledRejection` mặc định làm tiến trình thoát. Ghi log rồi để trình quản lý khởi động lại, không cố chạy tiếp ở trạng thái không rõ.

**Luyện:** [142](https://giathanh.github.io/senior-interview-prep/#q142)

## 4. Stream và backpressure

Bên đọc nhanh hơn bên ghi thì dữ liệu dồn trong bộ nhớ. `pipeline` lo cả backpressure lẫn dọn dẹp khi lỗi:

```js
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

async function* rows() {
  for (let id = 1; id <= 1000; id++) yield { id, total: id * 10 };
}
const toCsv = new Transform({
  writableObjectMode: true,
  transform(row, _encoding, done) { done(null, `${row.id},${row.total}\n`); },
});

await pipeline(Readable.from(rows()), toCsv, createGzip(), createWriteStream('/tmp/report.csv.gz'));
console.log('done');
```

Với `.pipe()` thường, lỗi ở một đoạn không đóng các đoạn còn lại.

**Luyện:** [141](https://giathanh.github.io/senior-interview-prep/#q141)

## 5. Ngữ cảnh request và tắt êm

`AsyncLocalStorage` giữ request ID qua các bước `await`, tương đương `Context` của Laravel.

**Tắt êm khi nhận SIGTERM:**

1. Báo readiness thất bại để load balancer ngừng gửi.
2. `server.close()` ngừng nhận kết nối mới, chờ request đang chạy.
3. Đóng consumer, rồi DB và Redis.
4. Có thời hạn cứng, ngắn hơn thời gian nền tảng chờ trước khi SIGKILL.

**Luyện:** [143](https://giathanh.github.io/senior-interview-prep/#q143) · [144](https://giathanh.github.io/senior-interview-prep/#q144)

## 6. Bộ nhớ và mở rộng

- Rò thường do `Map` cấp module dùng làm cache không giới hạn, listener không gỡ, closure giữ object lớn. So hai heap snapshot để tìm.
- Trong container, đặt `--max-old-space-size` thấp hơn giới hạn RAM, chừa chỗ cho buffer ngoài heap.
- Tận dụng nhiều nhân bằng nhiều tiến trình hoặc container. `worker_threads` cho việc nặng CPU, và nên dùng pool.
- Pool kết nối DB tính theo **mỗi tiến trình**. 10 container × pool 20 là 200 kết nối.

## 7. NestJS

| Thành phần | Vai trò | Tương đương Laravel |
|---|---|---|
| Module | Ranh giới, quyết định provider nào được export | Service provider |
| Guard | Cho qua hay không | Middleware auth, Policy |
| Pipe | Đổi kiểu và kiểm tra dữ liệu | Form Request |
| Interceptor | Bọc trước và sau handler | Middleware |
| Exception filter | Đổi lỗi thành phản hồi | Exception handler |

Thứ tự: **middleware → guard → interceptor (trước) → pipe → handler → interceptor (sau) → filter khi lỗi**.

- Guard chạy **trước** pipe nên nhận dữ liệu thô, chưa ép kiểu.
- Provider mặc định là singleton. `Scope.REQUEST` lan lên mọi lớp phụ thuộc và tạo lại mỗi request. Chỉ cần ngữ cảnh thì dùng `AsyncLocalStorage`.
- `ValidationPipe` nên bật `whitelist`, `forbidNonWhitelisted`, `transform`. Mảng lồng cần cả `@ValidateNested({ each: true })` và `@Type(() => ItemDto)`.
- Phụ thuộc vòng là dấu hiệu ranh giới sai. `forwardRef` chỉ che đi.

**Luyện:** [151](https://giathanh.github.io/senior-interview-prep/#q151) · [152](https://giathanh.github.io/senior-interview-prep/#q152) · [153](https://giathanh.github.io/senior-interview-prep/#q153) · [154](https://giathanh.github.io/senior-interview-prep/#q154) · [155](https://giathanh.github.io/senior-interview-prep/#q155) · [156](https://giathanh.github.io/senior-interview-prep/#q156) · [157](https://giathanh.github.io/senior-interview-prep/#q157) · [158](https://giathanh.github.io/senior-interview-prep/#q158)

## 8. Câu hỏi đào sâu

**`process.nextTick` khác `setImmediate`?** `nextTick` chạy ngay sau callback hiện tại, trước Promise, lạm dụng thì I/O bị đói. `setImmediate` chạy ở pha check.

**CommonJS và ESM?** ESM tĩnh, tree-shake được, có top-level await. Bản Node hiện hành cho phép `require` một module ESM nếu module đó không có top-level await.

**Vì sao phải commit lockfile và dùng `npm ci`?** Cài đúng cây phụ thuộc đã test, và báo lỗi nếu lệch `package.json`.

**Khi nào không dùng Node?** Tính toán nặng trong luồng chính, hoặc nghiệp vụ đã có sẵn trong ứng dụng PHP và chỉ cần thêm một API.

---

[Mục lục](README.md) · Trước: [Kiểm thử và chất lượng mã backend](20-kiem-thu.md) · Tiếp: [HTML, CSS và khả năng tiếp cận](22-html-css.md)
