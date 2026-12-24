# Vue, phần 1: Component từ đầu

[Mục lục](README.md) · Trước: [TypeScript cho senior](26-typescript.md) · Tiếp: [Vue, phần 2: Chuyên sâu](28-vue-2-chuyen-sau.md)

Dành cho người đã dùng Vue 2 hoặc Options API và cần nắm chắc cách viết hiện tại. Cơ chế reactivity và phần nâng cao ở [phần 2](28-vue-2-chuyen-sau.md). Theo Vue 3.5, `<script setup lang="ts">`.

## 1. Một component hoàn chỉnh

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';

interface Product { id: number; name: string; price: number; stock: number }

const props = defineProps<{ product: Product }>();
const emit = defineEmits<{ add: [productId: number, quantity: number] }>();

const quantity = ref(1);
const isOutOfStock = computed(() => props.product.stock === 0);
const total = computed(() => props.product.price * quantity.value);

function submit(): void {
  if (isOutOfStock.value) return;
  emit('add', props.product.id, quantity.value);
  quantity.value = 1;
}
</script>

<template>
  <form class="card" :class="{ 'card--disabled': isOutOfStock }" @submit.prevent="submit">
    <h3>{{ product.name }}</h3>
    <label>
      Quantity
      <input v-model.number="quantity" type="number" min="1" :max="product.stock" />
    </label>
    <output>{{ total }}</output>
    <button :disabled="isOutOfStock">{{ isOutOfStock ? 'Sold out' : 'Add to cart' }}</button>
  </form>
</template>

<style scoped>
.card--disabled { opacity: 0.6; }
</style>
```

- Trong script dùng `.value`, trong template thì tự mở.
- `v-model.number` trả chuỗi rỗng khi ô bị xóa trống, nên vẫn phải kiểm tra trước khi gửi.
- `scoped` thêm thuộc tính riêng cho phần tử của component. Muốn chạm tới con dùng `:deep(...)`.

## 2. Cú pháp template

| Cú pháp | Ghi nhớ |
|---|---|
| `v-if` | Tạo và hủy thật, mất state |
| `v-show` | Chỉ đổi `display`, hợp khi bật tắt nhiều |
| `v-for` | Luôn có `:key` ổn định là ID, không dùng index khi danh sách đổi thứ tự |
| `v-bind="object"` | Truyền nhiều thuộc tính |
| `:id` | Viết tắt của `:id="id"` từ 3.4 |
| `@click.stop.prevent` | Modifier áp dụng theo thứ tự |
| `v-html` | Không escape. Chỉ dùng với nội dung đã làm sạch |
| `v-once`, `v-memo` | Tối ưu hiếm khi cần |

**`v-if` cùng `v-for` trên một thẻ:** Vue 3 ưu tiên `v-if` nên nó không thấy biến lặp. Hãy lọc bằng `computed`.

**Key bằng index gây lỗi gì?** Xóa dòng đầu thì Vue tái sử dụng DOM của dòng đầu cho dòng hai. Nội dung đang gõ trong input nhảy sang dòng khác.

**Luyện:** [074](https://giathanh.github.io/senior-interview-prep/#q74)

## 3. `ref` hay `reactive`

| | `ref` | `reactive` |
|---|---|---|
| Kiểu | Mọi giá trị | Chỉ object |
| Gán lại cả giá trị | Được | Mất liên kết |
| Destructure | Không ảnh hưởng | Mất reactivity, cần `toRefs` |

Khuyến nghị: dùng `ref` mặc định, để cả dự án một kiểu.

```ts
import { computed, reactive, ref, toRefs } from 'vue';

const state = reactive({ count: 0 });
let { count } = state;            // plain number, no longer reactive
state.count++;
console.log(count, state.count);  // 0 1

const { count: linked } = toRefs(state);
state.count++;
console.log(linked.value);        // 2

const list = ref([3, 1, 2]);
const sorted = computed(() => [...list.value].sort((a, b) => a - b)); // copy: sort() mutates
list.value.push(0);
console.log(sorted.value, list.value); // [ 0, 1, 2, 3 ] [ 3, 1, 2, 0 ]
```

**Luyện:** [069](https://giathanh.github.io/senior-interview-prep/#q69)

## 4. `computed`, `watch`, `watchEffect`

| Nhu cầu | Dùng |
|---|---|
| Giá trị suy ra từ state khác | `computed` |
| Tác dụng phụ khi một nguồn cụ thể đổi, cần giá trị cũ | `watch` |
| Tác dụng phụ, tự theo dõi mọi thứ đã đọc | `watchEffect` |

```ts
import { nextTick, ref, watch, watchEffect } from 'vue';

const userId = ref(1);
const log: string[] = [];

watch(userId, (id, oldId, onCleanup) => {
  log.push(`load ${oldId}->${id}`);
  onCleanup(() => log.push(`cancel ${id}`)); // runs before the next call and on unmount
});
watchEffect(() => log.push(`effect ${userId.value}`));

userId.value = 2;
await nextTick();
userId.value = 3;
userId.value = 4; // same tick: only the last value is seen
await nextTick();
console.log(log);
// [ 'effect 1', 'load 1->2', 'effect 2', 'cancel 2', 'load 2->4', 'effect 4' ]
```

- Theo dõi thuộc tính của props phải dùng getter: `watch(() => props.id, ...)`.
- `deep: true` duyệt toàn bộ object, tốn kém với dữ liệu lớn. Từ 3.5 có thể truyền số tầng.
- `watchEffect` chỉ theo dõi phần đọc **trước `await` đầu tiên**.
- `computed` không được có tác dụng phụ. Dùng `watch` để đồng bộ hai state thường là dấu hiệu nên dùng `computed`.

**Luyện:** [070](https://giathanh.github.io/senior-interview-prep/#q70)

## 5. Vòng đời

`setup` → `onBeforeMount` → `onMounted` → `onBeforeUpdate` → `onUpdated` → `onBeforeUnmount` → `onUnmounted`. Có thêm `onActivated`, `onDeactivated` với `KeepAlive`, và `onErrorCaptured`.

- Con mounted **trước** cha.
- DOM có từ `onMounted`. Với SSR, `onMounted` chỉ chạy ở trình duyệt.
- Gọi API được ngay trong `setup`, không cần đợi `onMounted`.
- Dọn dẹp listener, timer, observer, WebSocket trong `onUnmounted`.
- Gọi hook sau một `await` ngoài `<script setup>` thì không gắn được vào component.

**Luyện:** [075](https://giathanh.github.io/senior-interview-prep/#q75)

## 6. Giao tiếp giữa component

| Cách | Khi nào |
|---|---|
| Props xuống, emit lên | Mặc định |
| `v-model` | Ô nhập và thành phần giống ô nhập |
| Slot | Cha quyết định phần hiển thị |
| `provide` / `inject` | Tổ tiên tới cháu sâu, ví dụ form và field |
| Store | State dùng ở nhiều nhánh |
| URL | Bộ lọc, trang, tab: thứ cần chia sẻ và giữ khi tải lại |

**Props chỉ đọc.** Sửa thuộc tính bên trong object prop không bị chặn lúc chạy, nhưng làm dữ liệu của cha đổi ngầm. Hãy sao chép ra bản nháp rồi emit.

**Luyện:** [072](https://giathanh.github.io/senior-interview-prep/#q72) · [073](https://giathanh.github.io/senior-interview-prep/#q73)

## 7. `defineModel`, slot, `useTemplateRef`

```vue
<script setup lang="ts" generic="T extends { id: number }">
import { onMounted, useTemplateRef } from 'vue';

const selected = defineModel<number | null>({ default: null });
defineProps<{ items: T[] }>();
defineSlots<{ item(props: { item: T; isSelected: boolean }): unknown; empty(): unknown }>();

const listElement = useTemplateRef<HTMLUListElement>('list');
defineExpose({ focus: () => listElement.value?.focus() });
onMounted(() => listElement.value?.scrollTo({ top: 0 }));
</script>

<template>
  <ul v-if="items.length" ref="list" tabindex="-1">
    <li v-for="item in items" :key="item.id">
      <button type="button" :aria-pressed="item.id === selected" @click="selected = item.id">
        <slot name="item" :item="item" :is-selected="item.id === selected" />
      </button>
    </li>
  </ul>
  <slot v-else name="empty" />
</template>
```

- `defineModel` thay cho cặp prop `modelValue` và emit `update:modelValue`.
- **Scoped slot** đưa dữ liệu từ con lên cho cha vẽ. Kiểu `T` giữ nguyên từ danh sách tới slot.
- Component với `<script setup>` đóng kín. Cha chỉ thấy thứ có trong `defineExpose`.

**Luyện:** [072](https://giathanh.github.io/senior-interview-prep/#q72)

## 8. Composable đầu tiên

```ts
import { onScopeDispose, readonly, ref, type Ref } from 'vue';

/** Counts down to zero. Stops by itself when the component is unmounted. */
export function useCountdown(seconds: number): { left: Readonly<Ref<number>>; start: () => void; stop: () => void } {
  const left = ref(seconds);
  let timer: ReturnType<typeof setInterval> | undefined;

  function stop(): void {
    clearInterval(timer);
    timer = undefined;
  }
  function start(): void {
    stop();
    left.value = seconds;
    timer = setInterval(() => {
      left.value -= 1;
      if (left.value <= 0) stop();
    }, 1000);
  }
  onScopeDispose(stop);

  return { left: readonly(left), start, stop };
}
```

Quy ước: tên bắt đầu bằng `use`, trả object chứa `ref`, nhận `MaybeRefOrGetter` khi đầu vào có thể thay đổi, tự dọn dẹp.

**Khác mixin:** nguồn của từng giá trị rõ ràng, không đụng tên, có kiểu.

**Biến khai báo ngoài hàm** được dùng chung cho mọi nơi gọi. Đó có thể là chủ ý, nhưng với SSR là rò rỉ dữ liệu giữa người dùng.

**Luyện:** [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 9. Từ Options API sang Composition API

| Options | Composition |
|---|---|
| `data()` | `ref`, `reactive` |
| `computed`, `watch` | `computed()`, `watch()` |
| `methods` | Hàm thường |
| `created` | Thân `setup` |
| `mounted`, `destroyed` | `onMounted`, `onUnmounted` |
| `this.$emit`, `this.$refs` | `emit`, `useTemplateRef` |
| `mixins` | Composable |
| `filters` | Hàm hoặc `computed` |

Options API vẫn được hỗ trợ. Lý do chuyển là gom mã theo **tính năng**, tái sử dụng logic và suy kiểu tốt hơn.

## 10. Hỏi nhanh

**Vì sao cập nhật xong mà DOM chưa đổi?** Vue gom cập nhật vào cuối tick. Dùng `await nextTick()`.

**Khi nào tách component?** Khi có trách nhiệm riêng, tái sử dụng, hoặc cần cô lập render. Không tách chỉ vì file dài.

**`v-model` trên component là gì?** Prop `modelValue` cộng sự kiện `update:modelValue`. Có thể có nhiều cái: `v-model:title`.

**Destructure props có giữ reactivity không?** Từ 3.5 có, vì compiler đổi thành `props.x`. Khi truyền vào `watch` vẫn cần getter.

> **English:** "I keep state as close as possible to where it is used, and lift it only when a second component needs it."

---

[Mục lục](README.md) · Trước: [TypeScript cho senior](26-typescript.md) · Tiếp: [Vue, phần 2: Chuyên sâu](28-vue-2-chuyen-sau.md)
