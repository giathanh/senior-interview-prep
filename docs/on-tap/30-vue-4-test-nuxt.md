# Vue, phần 4: Test, Nuxt và nâng cấp dự án cũ

[Mục lục](README.md) · Trước: [Vue, phần 3: Form, bảng và màn hình thật](29-vue-3-form-bang.md) · Tiếp: [Trình duyệt, hiệu năng và bảo mật frontend](31-trinh-duyet-hieu-nang.md)

## 1. Test cái gì

| Tầng | Công cụ | Nội dung |
|---|---|---|
| Hàm, composable | Vitest | Quy tắc, chuyển trạng thái |
| Component | Vitest + Vue Test Utils hoặc Testing Library | Người dùng thấy gì, bấm gì |
| Luồng chính | Playwright | Đăng nhập, đặt hàng, thanh toán |

Test qua **hành vi**: chữ hiển thị, sự kiện phát ra, yêu cầu gửi đi. Không test `wrapper.vm.x` hay tên lớp CSS.

**Luyện:** [081](https://giathanh.github.io/senior-interview-prep/#q81) · [085](https://giathanh.github.io/senior-interview-prep/#q85)

## 2. Test component và composable

```ts
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, expect, test, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import CustomerForm from './CustomerForm.vue';
import { useAsyncData } from './useAsyncData';

afterEach(() => vi.unstubAllGlobals());

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

test('shows the server message next to the field and keeps the input', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => json(422, { errors: { email: ['Email is taken.'] } })));
  const wrapper = mount(CustomerForm);

  await wrapper.get('#email').setValue('an@example.com');
  await wrapper.get('form').trigger('submit');
  await flushPromises();

  expect(wrapper.text()).toContain('Email is taken.');
  expect(wrapper.get<HTMLInputElement>('#email').element.value).toBe('an@example.com');
  expect(wrapper.emitted('saved')).toBeUndefined();
});

test('sends one request on a double submit', async () => {
  const fetchMock = vi.fn(async () => json(201, { id: 1 }));
  vi.stubGlobal('fetch', fetchMock);
  const wrapper = mount(CustomerForm);

  void wrapper.get('form').trigger('submit');
  void wrapper.get('form').trigger('submit');
  await flushPromises();

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(wrapper.emitted('saved')).toHaveLength(1);
});

test('a slow old response never replaces the new one', async () => {
  const resolvers: Record<string, (value: string) => void> = {};
  const query = ref('a');
  const scope = effectScope();
  const { data } = scope.run(() =>
    useAsyncData(query, (q) => new Promise<string>((resolve) => { resolvers[q] = resolve; })))!;

  query.value = 'ab';
  await nextTick();
  resolvers.ab?.('new');
  await flushPromises();
  resolvers.a?.('old');
  await flushPromises();

  expect(data.value).toBe('new');
  scope.stop();
});
```

- Component dùng router hoặc Pinia thì đưa vào `global.plugins`. Pinia có `createTestingPinia`.
- `vi.useFakeTimers()` cho debounce. Nhớ trả lại timer thật.
- **MSW** giả lập ở tầng mạng, dùng chung cho test và phát triển.
- Test đỏ ngẫu nhiên thường do chờ theo thời gian cố định thay vì chờ điều kiện.

**Luyện:** [084](https://giathanh.github.io/senior-interview-prep/#q84) · [085](https://giathanh.github.io/senior-interview-prep/#q85)

## 3. E2E với Playwright

```text
test('customer can cancel a pending order', async ({ page }) => {
  await page.goto('/orders?status=pending');
  await page.getByRole('button', { name: 'Cancel order 42' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Order cancelled')).toBeVisible();
});
```

Chọn phần tử theo vai trò và nhãn, vừa bền vừa kiểm tra luôn accessibility. Đăng nhập một lần rồi lưu `storageState`. Tạo dữ liệu qua API, không qua giao diện.

## 4. Khi nào cần Nuxt

| Cách render | Hợp với |
|---|---|
| SPA | Trang quản trị sau đăng nhập |
| SSR | Trang công khai cần SEO, dữ liệu đổi thường xuyên |
| SSG | Blog, tài liệu |
| ISR | Danh mục lớn, chấp nhận cũ vài phút |

Cái giá của SSR: máy chủ Node phải vận hành, mã chạy hai nơi, lỗi hydration, khó cache trang có người dùng đăng nhập.

**Luyện:** [077](https://giathanh.github.io/senior-interview-prep/#q77)

## 5. Kiến thức Nuxt cần có

- Định tuyến theo file `pages/`, tự import composable và component.
- `useFetch` và `useAsyncData` lấy dữ liệu ở server rồi gửi kèm trang, nên client không gọi lại. Dùng `$fetch` trực tiếp trong `setup` thì gọi **hai lần**. `$fetch` dành cho thao tác của người dùng.
- `useState` thay cho `ref` ở ngoài component. Biến toàn cục trên server dùng chung cho **mọi người dùng**.
- `runtimeConfig` giữ bí mật ở server, chỉ `runtimeConfig.public` mới ra client.
- `server/api` làm lớp BFF, che khóa và gộp lời gọi.
- `routeRules` chọn cách render theo từng đường dẫn.
- Middleware route kiểm soát điều hướng, không thay cho phân quyền ở API.

**Hydration mismatch:** server và client vẽ khác nhau. Nguyên nhân: `Date.now()`, `Math.random()`, múi giờ, `localStorage`, HTML lồng sai như `<div>` trong `<p>`. Cách xử lý: tính ở server rồi truyền xuống, `useId()`, `<ClientOnly>` cho phần chỉ có ở trình duyệt.

**Luyện:** [078](https://giathanh.github.io/senior-interview-prep/#q78) · [166](https://giathanh.github.io/senior-interview-prep/#q166)

## 6. Nâng Vue 2 lên Vue 3

Vue 2 hết hỗ trợ từ cuối năm 2023. Các bước cho dự án lớn:

1. **Kiểm kê** thư viện chưa có bản Vue 3, đặc biệt là UI kit.
2. Lên Vue 2.7 để dùng Composition API, chuyển Vuex sang Pinia, Vue CLI sang Vite khi còn ở Vue 2.
3. Bổ sung E2E cho luồng chính trước khi đổi.
4. Dùng `@vue/compat`, sửa dần từng cảnh báo, hoặc chuyển từng phần theo route.
5. Bỏ `compat`, bật kiểm tra kiểu.

| Thay đổi phá vỡ | Vue 3 |
|---|---|
| `new Vue()` | `createApp()` |
| `Vue.set`, `Vue.delete` | Không cần, vì dùng Proxy |
| `filters` | Hàm |
| `$on`, `$off` | Thư viện event nhỏ hoặc store |
| `value` / `input` của `v-model` | `modelValue` / `update:modelValue` |
| `.sync` | `v-model:name` |
| `v-if` và `v-for` cùng thẻ | `v-if` được ưu tiên |
| `beforeDestroy`, `destroyed` | `beforeUnmount`, `unmounted` |
| `$listeners` | Gộp vào `$attrs` |

**Viết lại từ đầu hay chuyển dần?** Chuyển dần gần như luôn an toàn hơn, vì vẫn phát hành được tính năng và rollback từng phần.

**Luyện:** [080](https://giathanh.github.io/senior-interview-prep/#q80)

## 7. Phiên bản hiện tại

Tháng 12/2026: Vue 3.5 là bản ổn định, 3.6 đang ở giai đoạn RC cùng **Vapor Mode**, chế độ biên dịch bỏ virtual DOM. Biết để trả lời, chưa cần dùng cho production.

Điểm mới đáng kể:
- **3.3:** component generic, `defineModel` thử nghiệm.
- **3.4:** `defineModel` ổn định, `:id` viết tắt, parser nhanh hơn.
- **3.5:** destructure props giữ reactivity, `useTemplateRef`, `useId`, `onWatcherCleanup`, hydrate lười.

## 8. Vue và React

| | Vue | React |
|---|---|---|
| Cập nhật | Theo dõi phụ thuộc tự động | Chạy lại component |
| Tối ưu tay | Hiếm | `memo` hoặc React Compiler |
| `setup` / thân hàm | Chạy một lần | Chạy mỗi lần render |
| State | Sửa trực tiếp | Bất biến |
| Hook | Không ràng buộc thứ tự gọi | Có quy tắc thứ tự |

Không nói cái nào "tốt hơn". Chọn theo đội, hệ sinh thái và tuyển dụng.

**Luyện:** [159](https://giathanh.github.io/senior-interview-prep/#q159)

## 9. Câu hỏi chốt

**Vue chậm khi nào?** Danh sách dài không ảo hóa, `deep` watch trên dữ liệu lớn, reactive sâu với object khổng lồ, props đổi tham chiếu liên tục.

**Đo thế nào?** Vue DevTools và tab Performance. Đo trước, sửa sau, đo lại.

**State nào không nên cho vào Pinia?** Dữ liệu server đã có cache riêng, state chỉ một component dùng, và bộ lọc nên nằm ở URL.

> **English:** "I would migrate route by route behind the existing URLs, so we can keep shipping and roll back a single page if something breaks."

---

[Mục lục](README.md) · Trước: [Vue, phần 3: Form, bảng và màn hình thật](29-vue-3-form-bang.md) · Tiếp: [Trình duyệt, hiệu năng và bảo mật frontend](31-trinh-duyet-hieu-nang.md)
