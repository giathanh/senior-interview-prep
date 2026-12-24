# JavaScript 3: Bất đồng bộ và bài viết tay

[Mục lục](README.md) · Trước: [JavaScript 2: Chuyên sâu](24-js-2-chuyen-sau.md) · Tiếp: [TypeScript cho senior](26-typescript.md)

Dạng bài hay gặp trong vòng live coding. Tự viết trước, chạy thử, rồi so với lời giải.

## 1. Promise trong một trang

| Hàm | Kết quả | Khi có lỗi |
|---|---|---|
| `Promise.all` | Mảng đủ kết quả | Reject ngay với lỗi đầu tiên, các việc khác **vẫn chạy** |
| `Promise.allSettled` | Trạng thái từng việc | Không reject |
| `Promise.race` | Việc xong đầu tiên, kể cả lỗi | Reject nếu việc đầu tiên lỗi |
| `Promise.any` | Việc **thành công** đầu tiên | `AggregateError` khi tất cả lỗi |

```js
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

console.log(await Promise.race([wait(20, 'slow'), wait(5, 'fast')]));                 // fast
console.log(await Promise.any([wait(5, 'x', true), wait(20, 'ok')]));                 // ok
console.log((await Promise.allSettled([wait(1, 'a'), wait(1, 'b', true)])).map((r) => r.status)); // [ 'fulfilled', 'rejected' ]
```

- `return` thiếu trong `.then` làm bước sau không chờ.
- `await` trong `try` mới bắt được lỗi. `return promise` trong `try` thì `catch` không chạy, phải `return await`.
- Hai việc độc lập: khởi động cả hai rồi `await Promise.all`, không `await` lần lượt.

**Luyện:** [067](https://giathanh.github.io/senior-interview-prep/#q67) · [142](https://giathanh.github.io/senior-interview-prep/#q142)

## 2. Đoán thứ tự in

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => { console.log('3'); queueMicrotask(() => console.log('4')); }).then(() => console.log('5'));
(async () => { console.log('6'); await null; console.log('7'); })();
console.log('8');
// 1 6 8 3 7 4 5 2, one per line
```

**Cách giải:** mã đồng bộ chạy trước (1, 6, 8). Rồi vét hết microtask theo thứ tự xếp hàng (3, 7, 4, 5). Cuối cùng mới tới timer (2). Phần trước `await` chạy đồng bộ.

**Luyện:** [066](https://giathanh.github.io/senior-interview-prep/#q66)

## 3. Debounce và throttle

```js
function debounce(fn, delay) {
  let timer;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

/** Runs at once, then at most once per interval, and never loses the last call. */
function throttle(fn, interval) {
  let last = -Infinity;
  let timer = null;
  return function throttled(...args) {
    const remaining = interval - (performance.now() - last);
    clearTimeout(timer);
    if (remaining <= 0) {
      last = performance.now();
      fn.apply(this, args);
    } else {
      timer = setTimeout(() => { last = performance.now(); fn.apply(this, args); }, remaining);
    }
  };
}

const log = [];
const search = debounce((q) => log.push(`d:${q}`), 20);
search('a'); search('ab'); search('abc');
const scroll = throttle((y) => log.push(`t:${y}`), 20);
scroll(1); scroll(2); scroll(3);
setTimeout(() => console.log(log.toSorted()), 80); // [ 'd:abc', 't:1', 't:3' ]
```

Debounce chờ **ngừng** thao tác, hợp với ô tìm kiếm. Throttle chạy **đều**, hợp với cuộn trang. Trong Vue nhớ `cancel` khi component bị gỡ.

**Luyện:** [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 4. Giới hạn số việc chạy cùng lúc

```js
async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;                       // no await between read and write: safe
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

`Promise.all(items.map(fetch))` với 5.000 phần tử sẽ mở 5.000 yêu cầu. Câu hỏi mở rộng: lỗi một việc thì dừng hay chạy tiếp?

## 5. Retry có backoff và hủy

```js
import { setTimeout as sleep } from 'node:timers/promises';

async function retry(task, { attempts = 3, baseMs = 100, shouldRetry = () => true, signal } = {}) {
  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await task(attempt);
    } catch (error) {
      if (attempt >= attempts || !shouldRetry(error)) throw error;
      const delay = Math.random() * baseMs * 2 ** (attempt - 1); // full jitter
      await sleep(delay, undefined, { signal });
    }
  }
}

console.log(await retry(async (n) => { if (n < 3) throw new Error('busy'); return `ok after ${n}`; }, { baseMs: 2 }));
// ok after 3
```

Chỉ thử lại thao tác **an toàn khi lặp lại** và lỗi tạm thời. Lỗi 4xx (trừ 408, 429) thì không thử.

**Luyện:** [096](https://giathanh.github.io/senior-interview-prep/#q96)

## 6. Tự viết `Promise.all`

```js
function all(iterable) {
  return new Promise((resolve, reject) => {
    const results = [];
    let pending = 0;
    for (const item of iterable) {
      const index = pending++;
      Promise.resolve(item).then((value) => {
        results[index] = value;                 // keep input order, not finish order
        if (--pending === 0) resolve(results);
      }, reject);
    }
    if (pending === 0) resolve(results);        // empty input
  });
}
console.log(await all([1, new Promise((r) => setTimeout(r, 5, 2)), 3]), await all([])); // [ 1, 2, 3 ] []
```

## 7. LRU cache

`Map` nhớ thứ tự chèn, nên phần tử đầu là phần tử lâu chưa dùng nhất:

```js
class LruCache {
  #map = new Map();
  constructor(capacity) { this.capacity = capacity; }
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);          // move to the newest position
    return value;
  }
  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.capacity) this.#map.delete(this.#map.keys().next().value);
  }
}
const lru = new LruCache(2);
lru.set('a', 1); lru.set('b', 2); lru.get('a'); lru.set('c', 3);
console.log(lru.get('a'), lru.get('b'), lru.get('c')); // 1 undefined 3
```

Cả hai thao tác là O(1).

## 8. Deep clone, deep equal, flatten

```js
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return a.getTime() === b.getTime();
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length
    && keys.every((key) => Object.hasOwn(b, key) && deepEqual(a[key], b[key]));
}

const flatten = (list) => list.reduce((acc, x) => (Array.isArray(x) ? [...acc, ...flatten(x)] : [...acc, x]), []);

console.log(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), deepEqual([1], { 0: 1 })); // true false
console.log(flatten([1, [2, [3, [4]]]])); // [ 1, 2, 3, 4 ]
```

Nói thêm giới hạn: chưa xử lý `Map`, `Set` và tham chiếu vòng. `flatten` trên sao chép mảng nhiều lần nên là O(n²), bản tối ưu dùng `push`.

## 9. Event emitter

```js
class Emitter {
  #handlers = new Map();
  on(event, handler) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, new Set());
    this.#handlers.get(event).add(handler);
    return () => this.#handlers.get(event)?.delete(handler); // unsubscribe
  }
  emit(event, ...args) {
    for (const handler of [...(this.#handlers.get(event) ?? [])]) handler(...args);
  }
}
const bus = new Emitter();
const seen = [];
const off = bus.on('paid', (id) => seen.push(id));
bus.emit('paid', 1); off(); bus.emit('paid', 2);
console.log(seen); // [ 1 ]
```

Sao chép danh sách trước khi duyệt để handler tự hủy đăng ký không làm lệch vòng lặp.

## 10. Biến đổi dữ liệu

**Dựng cây từ danh sách phẳng, O(n):**

```js
function buildTree(rows) {
  const nodes = new Map(rows.map((row) => [row.id, { ...row, children: [] }]));
  const roots = [];
  for (const node of nodes.values()) {
    const parent = nodes.get(node.parentId);
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}
const tree = buildTree([{ id: 2, parentId: 1 }, { id: 1, parentId: null }, { id: 3, parentId: 2 }]);
console.log(tree.length, tree[0].children[0].children[0].id); // 1 3
```

**Luyện:** [124](https://giathanh.github.io/senior-interview-prep/#q124)

## 11. Lỗi trong mã bất đồng bộ

Tìm lỗi trong đoạn sau:

```text
async function save(items) {
  items.forEach(async (item) => {
    await api.save(item);
  });
  showToast('Saved');
}
```

1. `forEach` không chờ, nên thông báo hiện trước khi lưu xong.
2. Lỗi trở thành unhandled rejection, người dùng vẫn thấy "Saved".
3. Không giới hạn số yêu cầu song song.

Sửa: `await mapLimit(items, 5, (item) => api.save(item))` trong `try/catch`, rồi mới báo.

## 12. Cách làm bài live coding

1. Nhắc lại đề và hỏi biên: rỗng, trùng, lỗi, kích thước.
2. Nói hướng giải và độ phức tạp trước khi gõ.
3. Viết bản chạy được, rồi mới tối ưu.
4. Tự chạy tay với một ví dụ thường và một ví dụ biên.
5. Nói điều sẽ thêm trong production.

> **English:** "Before I start, may I assume the input fits in memory? I'll write the simple version first, then talk about the edge cases."

---

[Mục lục](README.md) · Trước: [JavaScript 2: Chuyên sâu](24-js-2-chuyen-sau.md) · Tiếp: [TypeScript cho senior](26-typescript.md)
