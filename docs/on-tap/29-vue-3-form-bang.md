# Vue, phần 3: Form, bảng và màn hình thật

[Mục lục](README.md) · Trước: [Vue, phần 2: Chuyên sâu](28-vue-2-chuyen-sau.md) · Tiếp: [Vue, phần 4: Test, Nuxt và nâng cấp dự án cũ](30-vue-4-test-nuxt.md)

Ba bài thường gặp khi phỏng vấn thực hành: form gọi API Laravel, bảng có lọc và phân trang, ô tìm kiếm. Mỗi bài kèm lỗi mà ứng viên hay mắc.

## 1. Client HTTP

```ts
// api.ts
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
  });

  if (response.status === 204) return undefined as T;
  const body = (await response.json().catch(() => null)) as { message?: string; errors?: Record<string, string[]> } | null;
  if (!response.ok) {
    throw new ApiError(response.status, body?.message ?? `HTTP ${response.status}`, body?.errors);
  }
  return body as T; // validate with a schema where the source is not trusted
}
```

- `fetch` **không** ném lỗi với 4xx, 5xx.
- `Accept: application/json` để Laravel trả 422 dạng JSON thay vì redirect.
- 401 thì đưa về đăng nhập, 403 báo không có quyền, 419 lấy lại CSRF, 422 gắn vào từng ô, 429 chờ, 5xx báo lỗi chung kèm mã request.
- Dùng Sanctum bằng cookie còn phải gọi `/sanctum/csrf-cookie` và gửi header `X-XSRF-TOKEN`. Axios tự gửi header này khi bật `withXSRFToken`.

**Luyện:** [057](https://giathanh.github.io/senior-interview-prep/#q57) · [060](https://giathanh.github.io/senior-interview-prep/#q60)

## 2. Composable cho form

```ts
// useForm.ts
import { computed, reactive, ref, shallowRef } from 'vue';
import { ApiError } from './api';

export function useForm<T extends Record<string, unknown>>(initial: T) {
  const baseline = shallowRef(JSON.stringify(initial)); // must be reactive, see below
  const values = reactive(structuredClone(initial)) as T;
  const errors = ref<Partial<Record<string, string>>>({});
  const formError = ref<string | null>(null);
  const isSubmitting = ref(false);
  const isDirty = computed(() => JSON.stringify(values) !== baseline.value);

  async function submit(send: (values: T) => Promise<unknown>): Promise<boolean> {
    if (isSubmitting.value) return false; // double click
    isSubmitting.value = true;
    errors.value = {};
    formError.value = null;
    const sent = JSON.stringify(values); // the user may keep typing while we wait
    try {
      await send(values);
      baseline.value = sent;
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        errors.value = Object.fromEntries(
          Object.entries(error.fields).map(([field, messages]) => [field, messages[0]]),
        );
      } else {
        formError.value = 'Something went wrong. Your input is still here, please try again.';
      }
      return false;
    } finally {
      isSubmitting.value = false;
    }
  }

  return { values, errors, formError, isSubmitting, isDirty, submit };
}
```

**Vì sao `baseline` phải là `shallowRef`?** Nếu là biến `let` thường, sau khi lưu `values` không đổi nên `isDirty` không tính lại và vẫn là `true`. Người dùng vừa lưu xong vẫn bị hỏi "bạn có muốn rời trang". So sánh hai cách:

```ts
import { computed, reactive, shallowRef } from 'vue';

const values = reactive({ name: 'An' });
let plain = JSON.stringify(values);
const saved = shallowRef(JSON.stringify(values));
const dirtyPlain = computed(() => JSON.stringify(values) !== plain);
const dirtyRef = computed(() => JSON.stringify(values) !== saved.value);

values.name = 'Binh';
console.log(dirtyPlain.value, dirtyRef.value); // true true
plain = saved.value = JSON.stringify(values);  // save
console.log(dirtyPlain.value, dirtyRef.value); // true false
```

**Bài học:** `computed` chỉ thấy thay đổi của nguồn reactive.

## 3. Giao diện của form

```vue
<script setup lang="ts">
import { api } from './api';
import { useForm } from './useForm';

const emit = defineEmits<{ saved: [] }>();
const { values, errors, formError, isSubmitting, submit } = useForm({ name: '', email: '' });

async function save(): Promise<void> {
  const ok = await submit((body) => api('/api/customers', { method: 'POST', body: JSON.stringify(body) }));
  if (ok) emit('saved');
}
</script>

<template>
  <form novalidate @submit.prevent="save">
    <p v-if="formError" role="alert">{{ formError }}</p>

    <label for="email">Email</label>
    <input
      id="email"
      v-model.trim="values.email"
      type="email"
      autocomplete="email"
      :aria-invalid="Boolean(errors.email)"
      :aria-describedby="errors.email ? 'email-error' : undefined"
    />
    <p v-if="errors.email" id="email-error">{{ errors.email }}</p>

    <label for="name">Name</label>
    <input id="name" v-model.trim="values.name" autocomplete="name" />
    <p v-if="errors.name">{{ errors.name }}</p>

    <button :disabled="isSubmitting">{{ isSubmitting ? 'Saving…' : 'Save' }}</button>
  </form>
</template>
```

- Kiểm tra ở client là để tiện cho người dùng. Server vẫn quyết định.
- Khóa nút chống bấm đúp, nhưng việc tạo đơn vẫn cần idempotency key ở server.
- Laravel trả lỗi của mảng dạng `items.0.quantity`. Dùng nguyên chuỗi đó làm khóa.
- Form lớn: dùng VeeValidate hoặc FormKit với Zod.
- Rời trang khi `isDirty`: chặn bằng `onBeforeRouteLeave`, và `beforeunload` cho đóng tab.

**Luyện:** [056](https://giathanh.github.io/senior-interview-prep/#q56)

## 4. Bảng có lọc: state nằm ở URL

```ts
// useOrderFilters.ts
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const STATUSES = ['pending', 'paid', 'cancelled'] as const;
export type Status = (typeof STATUSES)[number];
const isStatus = (value: unknown): value is Status => STATUSES.includes(value as Status);

export function useOrderFilters() {
  const route = useRoute();
  const router = useRouter();

  // The URL is the single source of truth. Anything invalid falls back to a default.
  const filters = computed(() => ({
    q: typeof route.query.q === 'string' ? route.query.q : '',
    status: isStatus(route.query.status) ? route.query.status : undefined,
    page: Math.max(1, Math.trunc(Number(route.query.page)) || 1),
  }));

  function update(patch: Partial<{ q: string; status: Status | undefined; page: number }>) {
    const next = { ...filters.value, page: 1, ...patch }; // any filter change resets the page
    return router.replace({
      query: {
        ...(next.q && { q: next.q }),
        ...(next.status && { status: next.status }),
        ...(next.page > 1 && { page: String(next.page) }),
      },
    });
  }

  return { filters, update };
}
```

Lợi ích: tải lại trang, gửi link và nút Back đều đúng. Lỗi hay gặp là giữ thêm một bản trong `ref` rồi dùng hai `watch` đồng bộ qua lại.

## 5. Tải dữ liệu không bị race

```ts
// useAsyncData.ts
import { shallowRef, watch, type WatchSource } from 'vue';

export function useAsyncData<S, T>(source: WatchSource<S>, load: (value: S, signal: AbortSignal) => Promise<T>) {
  const data = shallowRef<T>();
  const error = shallowRef<unknown>();
  const isLoading = shallowRef(false);

  watch(source, async (value, _old, onCleanup) => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());
    isLoading.value = true;
    error.value = undefined;
    try {
      const result = await load(value, controller.signal);
      if (!controller.signal.aborted) data.value = result; // an old answer must never win
    } catch (cause) {
      if (!controller.signal.aborted) error.value = cause;
    } finally {
      if (!controller.signal.aborted) isLoading.value = false;
    }
  }, { immediate: true });

  return { data, error, isLoading };
}
```

Người dùng gõ "a" rồi "ab". Phản hồi của "a" về sau vẫn không được ghi đè. Giữ `data` cũ trong lúc tải trang mới để bảng không nhấp nháy.

Dự án thật nên dùng TanStack Query, có sẵn cache, gộp yêu cầu trùng và làm mới. Hãy biết tự viết để giải thích được nó làm gì.

**Luyện:** [071](https://giathanh.github.io/senior-interview-prep/#q71) · [128](https://giathanh.github.io/senior-interview-prep/#q128)

## 6. Bốn trạng thái của màn hình

```text
đang tải lần đầu   → skeleton, giữ chỗ để tránh nhảy bố cục
lỗi                → câu giải thích, nút thử lại, giữ nguyên bộ lọc
rỗng               → phân biệt "chưa có dữ liệu" và "không khớp bộ lọc"
có dữ liệu         → bảng, kèm chỉ báo nhỏ khi đang làm mới
```

Ứng viên thường chỉ làm trạng thái cuối. Nói ra cả bốn là điểm cộng rõ ràng.

## 7. Bảng lớn

- Phân trang ở server. Lọc và sắp xếp ở client chỉ khi có **toàn bộ** dữ liệu.
- Trên khoảng 1.000 dòng hiển thị thì ảo hóa.
- Chọn nhiều dòng: lưu `Set` các ID. "Chọn tất cả" qua nhiều trang phải gửi **bộ lọc** cho server, không gửi hàng nghìn ID.
- `shallowRef` cho danh sách lớn chỉ đọc.
- Cột có định dạng tiền và ngày: tạo sẵn một `Intl.NumberFormat`, không tạo lại cho mỗi ô.

**Luyện:** [076](https://giathanh.github.io/senior-interview-prep/#q76)

## 8. Upload file

- Kiểm tra kích thước và kiểu ở client để báo sớm, và kiểm tra lại ở server.
- File lớn: xin presigned URL rồi tải thẳng lên S3, sau đó báo server xác nhận.
- `fetch` không có tiến độ tải lên dùng rộng rãi. Dùng `XMLHttpRequest` hoặc Axios.
- Xem trước bằng `URL.createObjectURL` và nhớ `revokeObjectURL`.
- Gửi `FormData` thì **không** tự đặt `Content-Type`, vì trình duyệt phải thêm boundary.

**Luyện:** [064](https://giathanh.github.io/senior-interview-prep/#q64) · [115](https://giathanh.github.io/senior-interview-prep/#q115)

## 9. Cập nhật lạc quan

1. Hủy yêu cầu đọc đang bay để nó không ghi đè.
2. Lưu bản cũ, cập nhật giao diện ngay.
3. Lỗi thì trả lại bản cũ và báo người dùng.
4. Xong thì đọc lại từ server.

Hợp với thích, đánh dấu, kéo thả. **Không** hợp với thanh toán và trừ kho.

## 10. Đề luyện 45 phút

> Trang danh sách đơn hàng: tìm theo tên, lọc trạng thái, phân trang, hủy đơn. API có sẵn.

| Phút | Việc |
|---|---|
| 0 đến 5 | Hỏi yêu cầu, chốt kiểu dữ liệu và API |
| 5 đến 20 | Danh sách với bốn trạng thái |
| 20 đến 30 | Bộ lọc trên URL, debounce, chống race |
| 30 đến 38 | Hủy đơn: xác nhận, chống bấm đúp, xử lý 409 |
| 38 đến 45 | Một test, nói phần còn thiếu |

Tiêu chí tự chấm: URL giữ được bộ lọc, đổi lọc về trang 1, phản hồi cũ không thắng, lỗi hiển thị được, dùng được bằng bàn phím, kiểu không có `any`.

---

[Mục lục](README.md) · Trước: [Vue, phần 2: Chuyên sâu](28-vue-2-chuyen-sau.md) · Tiếp: [Vue, phần 4: Test, Nuxt và nâng cấp dự án cũ](30-vue-4-test-nuxt.md)
