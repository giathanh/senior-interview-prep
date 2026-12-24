# JavaScript 1: Nền tảng

[Mục lục](README.md) · Trước: [HTML, CSS và khả năng tiếp cận](22-html-css.md) · Tiếp: [JavaScript 2: Chuyên sâu](24-js-2-chuyen-sau.md)

Phần sâu về event loop, bộ nhớ và module ở [JavaScript 2](24-js-2-chuyen-sau.md). Ví dụ chạy bằng Node 22 trở lên, kết quả ghi trong comment.

## 1. Kiểu dữ liệu

Bảy kiểu nguyên thủy: `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`. Còn lại là object, gồm cả mảng và hàm.

```js
console.log(typeof null, typeof [], typeof function () {}, typeof NaN); // object object function number
console.log(Array.isArray([]));                                         // true
console.log(0.1 + 0.2 === 0.3, Number.MAX_SAFE_INTEGER);                // false 9007199254740991
console.log(9007199254740993);                                          // 9007199254740992
```

ID kiểu `BIGINT` từ MySQL có thể vượt mức an toàn, nên trả dạng chuỗi trong JSON. Tiền dùng số nguyên theo đơn vị nhỏ nhất.

## 2. Ép kiểu

Giá trị **falsy**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Mọi thứ khác là truthy, kể cả `"0"`, `[]` và `{}`.

```js
console.log(1 + '2', '3' * '2', [] + {}, +true);        // 12 6 [object Object] 1
console.log(null == undefined, null == 0, '' == 0);     // true false true
console.log(NaN === NaN, Object.is(NaN, NaN));          // false true
console.log(Number(''), Number(' 12 '), Number('12px'), parseInt('12px', 10)); // 0 12 NaN 12
```

Dùng `===`. Ngoại lệ chấp nhận được là `x == null`, kiểm tra cả `null` và `undefined`.

**`||` khác `??`:**

```js
const page = { size: 0, title: '' };
console.log(page.size || 20, page.size ?? 20);          // 20 0
console.log(page.author?.name ?? 'unknown');            // unknown
```

Khác PHP: `"0"` và mảng rỗng là truthy trong JavaScript, nhưng falsy trong PHP.

## 3. Biến và phạm vi

| | Phạm vi | Hoisting | Gán lại |
|---|---|---|---|
| `var` | Hàm | Có, giá trị `undefined` | Có |
| `let` | Khối | Có, nhưng nằm trong TDZ | Có |
| `const` | Khối | Như `let` | Không |

```js
console.log(a); // undefined
var a = 1;
try { console.log(b); } catch (e) { console.log(e.name); } // ReferenceError
let b = 2;

const user = { name: 'An' };
user.name = 'Binh';            // const protects the binding, not the object
console.log(user.name);        // Binh
```

Khai báo hàm được hoist cả thân. Biểu thức hàm thì không.

## 4. Closure

Closure là hàm cùng môi trường nơi nó được **tạo ra**.

```js
function createCounter() {
  let count = 0; // private: only the returned functions can reach it
  return { increment: () => ++count, value: () => count };
}
const counter = createCounter();
counter.increment(); counter.increment();
console.log(counter.value()); // 2

const withVar = [], withLet = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withVar.map((f) => f()), withLet.map((f) => f())); // [ 3, 3, 3 ] [ 0, 1, 2 ]
```

`let` tạo biến mới cho mỗi vòng lặp. Closure giữ **biến**, không giữ bản sao giá trị.

## 5. `this`

Quyết định bởi **cách gọi**, theo thứ tự ưu tiên:

| Cách gọi | `this` |
|---|---|
| `new Fn()` | Object mới |
| `fn.call(x)`, `apply`, `bind` | `x` |
| `obj.fn()` | `obj` |
| `fn()` | `undefined` trong strict mode |
| Arrow function | Lấy từ nơi định nghĩa, không đổi được |

```js
'use strict';
const cart = {
  total: 10,
  regular() { return this?.total; },
  arrow: () => typeof this,
};
const detached = cart.regular;
console.log(cart.regular(), detached(), detached.call({ total: 5 })); // 10 undefined 5
```

Truyền method làm callback là mất `this`. Bọc arrow function hoặc `bind`.

## 6. Prototype và class

```js
class Animal {
  #energy = 1;                        // truly private
  static count = 0;
  constructor(name) { this.name = name; Animal.count++; }
  speak() { return `${this.name}:${this.#energy}`; }
}
class Dog extends Animal {
  speak() { return `${super.speak()}!`; }
}
const rex = new Dog('Rex');
console.log(rex.speak(), Animal.count);                               // Rex:1! 1
console.log(Object.hasOwn(rex, 'name'), Object.hasOwn(rex, 'speak')); // true false
console.log(Object.getPrototypeOf(rex) === Dog.prototype);            // true
```

Đọc thuộc tính: tìm ở object, không có thì đi lên prototype, tới `null` thì trả `undefined`. `class` là cú pháp trên cơ chế này, method nằm ở prototype và dùng chung.

## 7. Object

```js
const source = { id: 1, tags: ['a'], createdAt: new Date(0) };
const shallow = { ...source };
const deep = structuredClone(source);
source.tags.push('b');
console.log(shallow.tags, deep.tags, deep.createdAt instanceof Date); // [ 'a', 'b' ] [ 'a' ] true

const { id, ...rest } = source;
console.log(id, Object.keys(rest)); // 1 [ 'tags', 'createdAt' ]
```

- `structuredClone` giữ `Date`, `Map`, `Set` và tham chiếu vòng. Không sao chép được hàm và mất prototype của class.
- `JSON.parse(JSON.stringify(x))` làm mất `undefined`, hàm, biến `Date` thành chuỗi.
- `Object.freeze` chỉ đóng băng một tầng.
- Khóa của object luôn là chuỗi hoặc symbol. Khóa giống số nguyên được xếp lên trước theo thứ tự tăng.

**`Map`** khi khóa động, thêm xóa nhiều, cần `size`, hoặc khóa là object. **Object** khi cấu trúc cố định. **`Set`** để loại trùng và tra cứu nhanh.

## 8. Mảng

| Thay đổi mảng gốc | Trả mảng mới |
|---|---|
| `push`, `pop`, `shift`, `unshift` | `concat`, spread |
| `splice` | `slice`, `toSpliced` |
| `sort`, `reverse` | `toSorted`, `toReversed` |
| `fill` | `map`, `filter`, `with` |

```js
const numbers = [10, 9, 1];
console.log(numbers.toSorted(), numbers.toSorted((x, y) => x - y)); // [ 1, 10, 9 ] [ 1, 9, 10 ]
console.log(numbers.at(-1), numbers);                               // 1 [ 10, 9, 1 ]

const orders = [{ id: 1, status: 'paid' }, { id: 2, status: 'new' }, { id: 3, status: 'paid' }];
console.log(Object.groupBy(orders, (o) => o.status).paid.length);   // 2
console.log(['1', '2', '3'].map(parseInt));                         // [ 1, NaN, NaN ]
```

`sort` mặc định so theo **chuỗi**. `map(parseInt)` sai vì `map` truyền thêm chỉ số vào tham số cơ số.

`forEach` không chờ `async` và không dừng giữa chừng được. Dùng `for...of`.

## 9. Hàm

```js
function sum(first, ...others) { return others.reduce((a, b) => a + b, first); }
const curry = (fn) => (a) => (b) => fn(a, b);
const compose = (...fns) => (x) => fns.reduceRight((acc, fn) => fn(acc), x);

console.log(sum(1, 2, 3), curry(sum)(1)(2));                    // 6 3
console.log(compose((x) => x + 1, (x) => x * 10)(2));           // 21

let calls = 0;
const makeId = () => ++calls;
function create(id = makeId()) { return id; }
create(5); create();
console.log(calls);                                              // 1
```

Giá trị mặc định tính **mỗi lần gọi**, chỉ khi đối số là `undefined`.

## 10. Iterator và generator

```js
class Range {
  constructor(from, to) { this.from = from; this.to = to; }
  *[Symbol.iterator]() { for (let n = this.from; n <= this.to; n++) yield n; }
}
console.log([...new Range(1, 4)], Math.max(...new Range(1, 4))); // [ 1, 2, 3, 4 ] 4

async function* pages(fetchPage) {
  let cursor = null;
  do {
    const { items, next } = await fetchPage(cursor);
    yield* items;
    cursor = next;
  } while (cursor);
}
```

`for...of` duyệt giá trị của iterable. `for...in` duyệt khóa, kể cả khóa kế thừa, nên không dùng cho mảng.

## 11. Lỗi, ngày giờ, biểu thức chính quy

```js
class ApiError extends Error {
  constructor(message, { status, cause }) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
  }
}
try {
  try { JSON.parse('{'); } catch (cause) { throw new ApiError('Bad response', { status: 502, cause }); }
} catch (e) {
  console.log(e.name, e.status, e.cause.name); // ApiError 502 SyntaxError
}

console.log(new Date('2026-01-31').toISOString());      // 2026-01-31T00:00:00.000Z
const d = new Date(2026, 0, 31); d.setMonth(1);
console.log(d.getMonth());                              // 2, February has no day 31

const re = /\d/g;
console.log(re.test('1'), re.test('1'));                // true false, lastIndex is kept
```

- `new Date('2026-01-31')` hiểu là **UTC**, còn `new Date('2026-01-31T00:00')` là giờ địa phương.
- Hiển thị bằng `Intl.DateTimeFormat`, tiền bằng `Intl.NumberFormat`.
- Regex có thể gây **ReDoS** khi lồng các lượng từ như `(a+)+$` với dữ liệu người dùng.

## 12. Hỏi nhanh

**`undefined` khác `null`?** `undefined` là chưa có giá trị, `null` là chủ động để trống. `JSON.stringify` bỏ khóa `undefined`, giữ `null`.

**`==` có bao giờ nên dùng?** Chỉ `== null`.

**Truyền tham trị hay tham chiếu?** Luôn truyền giá trị. Với object, giá trị đó là tham chiếu, nên sửa thuộc tính thì bên ngoài thấy, gán lại biến thì không.

**`WeakMap` để làm gì?** Gắn dữ liệu phụ vào object mà không ngăn bộ thu gom rác.

**Strict mode đổi gì?** Gán biến chưa khai báo là lỗi, `this` không tự thành `window`. ES module và class luôn ở strict mode.

---

[Mục lục](README.md) · Trước: [HTML, CSS và khả năng tiếp cận](22-html-css.md) · Tiếp: [JavaScript 2: Chuyên sâu](24-js-2-chuyen-sau.md)
