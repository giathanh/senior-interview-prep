# JavaScript 2: Chuyên sâu

[Mục lục](README.md) · Trước: [JavaScript 1: Nền tảng](23-js-1-nen-tang.md) · Tiếp: [JavaScript 3: Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md)

Bổ sung cho [frontend, mục 3–5 và 7](frontend.md#3-javascript-giá-trị-scope-và-closure).

## 1. Execution context, hoisting và scope

Trước khi chạy, engine quét khai báo:

| Khai báo | Hoisting | Phạm vi |
|---|---|---|
| `var` | Có, giá trị `undefined` | Hàm |
| `let`, `const`, `class` | Có, nhưng trong temporal dead zone | Khối |
| `function f() {}` | Cả thân hàm | Hàm hoặc khối |

Scope xác định theo **nơi viết** (lexical), không theo nơi gọi. Đây là nền tảng của closure.

Closure giữ sống những biến nó dùng. Một listener không được gỡ có thể giữ cả mảng dữ liệu lớn, và đó là dạng rò bộ nhớ phổ biến.

## 2. `this` theo thứ tự ưu tiên

1. Arrow function: lấy từ nơi định nghĩa, không đổi được.
2. `new Fn()`: object mới.
3. `call`, `apply`, `bind`: giá trị truyền vào.
4. `obj.fn()`: `obj`.
5. Gọi trần: `undefined` ở strict mode và module.

```js
'use strict';
const cart = {
  items: [1, 2],
  total() { return this.items.length; },
  delayed() { return [0].map(() => this.items.length)[0]; }, // arrow keeps `this`
};
const { total } = cart;
console.log(cart.total(), cart.delayed(), total.call({ items: [1] })); // 2 2 1
try { total(); } catch (e) { console.log(e.name); } // TypeError
```

## 3. Prototype và class

```js
class Shape {
  #name; // truly private, checked by the engine
  static count = 0;
  constructor(name) { this.#name = name; Shape.count++; }
  describe() { return `${this.#name} with area ${this.area()}`; }
}
class Square extends Shape {
  constructor(side) { super('square'); this.side = side; }
  area() { return this.side ** 2; }
}
const s = new Square(3);
console.log(s.describe());                                    // square with area 9
console.log(Object.getPrototypeOf(s) === Square.prototype);   // true
console.log(Object.hasOwn(s, 'side'), Object.hasOwn(s, 'area')); // true false
```

- Phương thức nằm trên prototype, dùng chung. Hàm gán trong constructor thì mỗi instance một bản.
- `instanceof` đi dọc chuỗi prototype và sai khi object đến từ iframe khác. Dùng `Array.isArray` cho mảng.
- **Prototype pollution:** gộp sâu dữ liệu người dùng có khóa `__proto__` có thể sửa `Object.prototype`. Dùng `Map`, `Object.create(null)` hoặc thư viện đã vá.

## 4. Ép kiểu

- Falsy gồm: `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. `[]` và `{}` là truthy.
- `+` nối chuỗi nếu một vế là chuỗi: `1 + '2'` là `'12'`, còn `'3' - 1` là `2`.
- `Object.is(NaN, NaN)` là `true`, `Object.is(0, -0)` là `false`. Vue dùng `Object.is` để biết giá trị có đổi không.
- Số nguyên chính xác tới `2^53 - 1`. **ID `BIGINT` từ MySQL phải gửi dạng chuỗi**, nếu không sẽ bị làm tròn:

```js
console.log(JSON.parse('{"id": 9007199254740993}').id); // 9007199254740992
console.log(0.1 + 0.2 === 0.3);                         // false
```

## 5. Bất đồng bộ nâng cao

**Thứ tự giữa microtask và task:** microtask sinh thêm microtask vẫn chạy hết trước khi vẽ, nên vòng lặp Promise vô hạn làm đứng trang.

```js
console.log(1);
setTimeout(() => {
  console.log(2);
  Promise.resolve().then(() => console.log(3));
});
setTimeout(() => console.log(4));
queueMicrotask(() => { console.log(5); queueMicrotask(() => console.log(6)); });
console.log(7);
// 1 7 5 6 2 3 4
```

**Tự viết `Promise.all`** là câu live coding hay gặp:

```js
function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable];
    const results = new Array(items.length);
    let pending = items.length;
    if (pending === 0) return resolve(results);
    items.forEach((item, index) => {
      // Promise.resolve accepts plain values too
      Promise.resolve(item).then((value) => {
        results[index] = value; // keep input order, not completion order
        if (--pending === 0) resolve(results);
      }, reject);
    });
  });
}
console.log(await promiseAll([1, Promise.resolve(2), new Promise((r) => setTimeout(r, 5, 3))])); // [ 1, 2, 3 ]
```

**Retry có backoff và hủy được:**

```js
async function retry(task, { attempts = 3, baseMs = 100, signal, shouldRetry = () => true } = {}) {
  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await task({ attempt, signal });
    } catch (error) {
      if (attempt >= attempts || signal?.aborted || !shouldRetry(error)) throw error;
      const wait = Math.random() * baseMs * 2 ** (attempt - 1); // full jitter
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}
let calls = 0;
console.log(await retry(async () => { if (++calls < 3) throw new Error('flaky'); return calls; }, { baseMs: 1 })); // 3
```

**`return await` hay `return`?** Trong `try`, phải có `await` thì `catch` mới bắt được lỗi.

**Luyện:** [066](https://giathanh.github.io/senior-interview-prep/#q66) · [067](https://giathanh.github.io/senior-interview-prep/#q67) · [071](https://giathanh.github.io/senior-interview-prep/#q71)

## 6. Iterator, generator và async iterator

```js
function* chunk(items, size) {
  for (let i = 0; i < items.length; i += size) yield items.slice(i, i + size);
}
console.log([...chunk([1, 2, 3, 4, 5], 2)]); // [ [ 1, 2 ], [ 3, 4 ], [ 5 ] ]

// Hides cursor pagination behind a simple loop
async function* pages(fetchPage) {
  let cursor = null;
  do {
    const { data, next } = await fetchPage(cursor);
    yield* data;
    cursor = next;
  } while (cursor);
}
const fake = async (c) => (c ? { data: [3], next: null } : { data: [1, 2], next: 'p2' });
const all = [];
for await (const row of pages(fake)) all.push(row);
console.log(all); // [ 1, 2, 3 ]
```

## 7. Cấu trúc dữ liệu

| | Dùng khi |
|---|---|
| `Map` | Khóa động hoặc không phải chuỗi, cần đếm và giữ thứ tự |
| Object | Bản ghi có hình dạng biết trước, cần JSON |
| `Set` | Loại trùng, kiểm tra có mặt O(1), giao và hợp tập |
| `WeakMap`, `WeakSet` | Gắn dữ liệu vào object mà không giữ nó sống |

Object đưa khóa dạng số nguyên lên trước theo thứ tự tăng, nên không dựa vào thứ tự chèn khi khóa là ID.

```js
console.log(Object.keys({ b: 1, 10: 1, 2: 1 })); // [ '2', '10', 'b' ]
const orders = [{ s: 'paid', t: 5 }, { s: 'new', t: 1 }, { s: 'paid', t: 7 }];
console.log(Object.groupBy(orders, (o) => o.s).paid.length); // 2
```

## 8. Lập trình hàm thực dụng

- Hàm thuần: cùng đầu vào cho cùng đầu ra, không tác dụng phụ. Dễ test và cache.
- `reduce` để dựng object bằng spread trong mỗi vòng là O(n²). Dùng vòng lặp hoặc `Object.fromEntries`.
- `map(parseInt)` cho kết quả sai vì `parseInt` nhận index làm cơ số.

```js
console.log(['1', '2', '3'].map(parseInt)); // [ 1, NaN, NaN ]
console.log(['1', '2', '3'].map(Number));   // [ 1, 2, 3 ]
```

## 9. Module

- ESM phân tích tĩnh nên tree-shake được, export là **live binding**. CommonJS chạy khi `require` và trả giá trị tại thời điểm đó.
- `"sideEffects": false` trong `package.json` cho phép bundler bỏ file không dùng. Khai sai có thể mất CSS.
- **Barrel file** `index.ts` export lại mọi thứ làm chậm build và dễ tạo phụ thuộc vòng. Import thẳng từ file.
- `import()` trả Promise, dùng để tách bundle.

## 10. Bộ nhớ

Garbage collector xóa object không còn đi tới được từ gốc. Nguồn rò: listener trên `window`, `setInterval`, `Map` cache không giới hạn, DOM đã gỡ nhưng còn biến giữ, closure.

Cách tìm: DevTools → Memory → chụp heap, thao tác lặp lại vài lần, chụp tiếp, so *Objects allocated between snapshots*, xem **retainers**.

Một `AbortController` gỡ được nhiều listener: `addEventListener('scroll', fn, { signal })`.

## 11. Live coding hay gặp

```js
// Throttle: at most one call per interval, always delivers the last arguments
function throttle(fn, interval) {
  let last = -Infinity, timer = null, lastArgs;
  return function throttled(...args) {
    const now = Date.now();
    lastArgs = args;
    if (now - last >= interval) {
      last = now;
      fn.apply(this, args);
    } else if (timer === null) {
      timer = setTimeout(() => {
        timer = null;
        last = Date.now();
        fn.apply(this, lastArgs);
      }, interval - (now - last));
    }
  };
}

// LRU cache: Map keeps insertion order, so the first key is the oldest
class LruCache {
  #map = new Map();
  constructor(capacity) { this.capacity = capacity; }
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value); // mark as most recently used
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
console.log(lru.get('b'), lru.get('a')); // undefined 1

// Event emitter that returns an unsubscribe function
class Emitter {
  #handlers = new Map();
  on(event, handler) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, new Set());
    this.#handlers.get(event).add(handler);
    return () => this.#handlers.get(event)?.delete(handler);
  }
  emit(event, payload) {
    // Copy first: a handler may unsubscribe while we iterate
    for (const handler of [...(this.#handlers.get(event) ?? [])]) handler(payload);
  }
}
const bus = new Emitter();
const off = bus.on('x', (v) => console.log('got', v));
bus.emit('x', 1); off(); bus.emit('x', 2); // got 1

const throttled = throttle((v) => console.log('run', v), 20);
throttled(1); throttled(2); throttled(3); // run 1, then run 3 after 20ms
```

Các bài khác nên tự viết: deep clone, deep equal, flatten, curry, `Promise.allSettled`, chuyển danh sách phẳng thành cây.

**Luyện:** [122](https://giathanh.github.io/senior-interview-prep/#q122) · [123](https://giathanh.github.io/senior-interview-prep/#q123) · [124](https://giathanh.github.io/senior-interview-prep/#q124) · [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 12. Câu hỏi đào sâu

**Debounce khác throttle?** Debounce chờ ngừng thao tác rồi chạy một lần, hợp ô tìm kiếm. Throttle chạy đều theo nhịp, hợp cuộn trang.

**`null` khác `undefined`?** `undefined` là chưa có giá trị, `null` là cố ý trống. `JSON.stringify` bỏ khóa có giá trị `undefined` và giữ `null`, điều này quan trọng khi gửi PATCH.

**`for...in` và `for...of`?** `in` duyệt tên thuộc tính, cả kế thừa. `of` duyệt giá trị của iterable.

**`structuredClone` thay `JSON.parse(JSON.stringify())`?** Giữ được `Date`, `Map`, `Set`, tham chiếu vòng. Cả hai không sao chép hàm: bản đầu ném lỗi, bản sau bỏ qua. Proxy của Vue phải qua `toRaw` trước.

**JavaScript một luồng thì vì sao có race condition?** Vì các đoạn giữa hai `await` đan xen nhau.

> **English:** "The language is single-threaded, but my async functions still interleave at every await."

---

[Mục lục](README.md) · Trước: [JavaScript 1: Nền tảng](23-js-1-nen-tang.md) · Tiếp: [JavaScript 3: Bất đồng bộ và bài viết tay](25-js-3-bai-luyen.md)
