# Kế hoạch soạn bài học tiếng Việt từ các khoá học Claude

File này dành cho model thực hiện. Đọc hết mục **Quy tắc** trước khi viết bài đầu tiên của mỗi phiên.

## Mục tiêu

Soạn bộ bài học tiếng Việt, **mỗi bài gốc một file**, bám theo các khoá trên [Claude Academy](https://academy.claude.com/courses) trong lộ trình 4 tuần ôn thi Claude Certified Developer: Foundations. Người đọc là lập trình viên người Việt đã biết lập trình, đang ôn thi.

## Cấu trúc thư mục

```
bai-hoc/
├── PLAN.md               ← file này (chỉ đọc)
├── MAU-BAI-HOC.md        ← mẫu bắt buộc cho mỗi bài (chỉ đọc)
├── THUAT-NGU.md          ← bảng thuật ngữ chung (chỉ đọc khi làm trong worktree)
├── PROMPT-PHIEN.md       ← prompt để bắt đầu mỗi phiên
├── tuan-1/
│   ├── TIEN-DO.md        ← danh sách bài, trạng thái, ghi chú bàn giao
│   ├── A-claude-platform-101/01-what-is-the-claude-platform.md
│   └── ...
├── tuan-2/ ...
├── tuan-3/ ...
└── tuan-4/ ...
```

Đường dẫn file của từng bài đã ghi sẵn trong `TIEN-DO.md` của mỗi tuần. Dùng đúng đường dẫn đó.

## Khối lượng

| Tuần | Nội dung | Số bài | Số phiên |
|---|---|---|---|
| 1 | Claude Platform 101, Building with the Claude API (module 1, 2, 3, 5, 6), ôn tập | 48 | 8 |
| 2 | Building with the Claude API (module 4: tool use), Tool use with the Messages API, Prompt engineering, ôn tập | 27 | 5 |
| 3 | Building with the Claude API (module 7, 9), MCP cơ bản và nâng cao, Building effective agents, Subagents, Agent skills, ôn tập | 41 | 8 |
| 4 | Building with the Claude API (module 8), Claude Code 101, Claude Code in Action, Evals, Bảo mật, Ôn thi | 33 | 6 |
| **Tổng** | | **149** | **27** |

Bài ôn tập cuối tuần (nhóm OT) luôn là một phiên riêng, và chỉ đọc các mục "Bạn sẽ học được gì", "Lưu ý", "Tự kiểm tra" của các bài, không đọc toàn bộ.

Khoá *Building with the Claude API* có 67 bài, phủ chủ đề của cả 4 tuần, nên được chia module theo tuần có chủ đề tương ứng. Nhiều bài trùng nhau giữa các khoá. Bài trùng được đánh dấu **↪** trong `TIEN-DO.md` và chỉ viết ngắn (xem mục Bài trùng).

## Quy trình mỗi tuần: một worktree, một nhánh

Mỗi tuần làm trong một git worktree riêng, trên nhánh `bai-hoc/tuan-N`. Tạo từ thư mục repo chính, sau khi `main` đã có các file kế hoạch này:

```bash
cd /Users/giathanh/Documents/projects/senior-interview-prep
git pull
git worktree add ../senior-interview-prep-tuan-1 -b bai-hoc/tuan-1
```

Lần push đầu tiên của nhánh:

```bash
cd /Users/giathanh/Documents/projects/senior-interview-prep-tuan-1
git push -u origin bai-hoc/tuan-1
```

- Mỗi phiên làm việc mở **trong thư mục worktree của tuần đó**, không mở trong repo chính.
- Chỉ tạo và sửa file trong `bai-hoc/tuan-N/` của tuần mình. Không sửa `PLAN.md`, `MAU-BAI-HOC.md`, `THUAT-NGU.md`, `README.md` hay thư mục tuần khác.
- Nên làm lần lượt tuần 1 → 4, vì tuần sau có link về bài tuần trước. Có thể chạy song song nhiều tuần, vì mỗi tuần chỉ ghi vào thư mục riêng nên không xung đột.

## Quy trình mỗi phiên

Một phiên chỉ làm **một nhóm bài** (cột "Nhóm" trong `TIEN-DO.md`, tối đa khoảng 8 bài).

1. Đọc `PLAN.md`, `MAU-BAI-HOC.md`, `THUAT-NGU.md` và `tuan-N/TIEN-DO.md`.
2. Đọc mục **Ghi chú bàn giao** cuối `TIEN-DO.md` để biết phiên trước dừng ở đâu.
3. Làm lần lượt từng bài có trạng thái ⬜ trong nhóm được giao, theo **Quy trình mỗi bài**.
4. Hết nhóm: thêm một dòng vào **Ghi chú bàn giao** (đã làm gì, vướng gì, thuật ngữ mới), commit, push, rồi **dừng** và báo cáo ngắn. Không tự làm sang nhóm tiếp theo.

## Quy trình mỗi bài

1. **Lấy nguồn:**
   - Mở trang khoá học (link trong `TIEN-DO.md`) và tìm bài tương ứng.
   - Nếu trang bài chỉ có video hoặc không đọc được, dùng tài liệu chính thức ([docs.anthropic.com](https://docs.anthropic.com)) cho đúng chủ đề.
   - Mỗi bài đọc tối đa trang bài gốc và 2–3 trang tài liệu. Không đọc cả khoá.
2. **Viết bài** theo `MAU-BAI-HOC.md`, 400–900 từ. Bài ↪ trùng chỉ 100–250 từ.
3. **Kiểm tra code** (nếu bài có code Python):
   - Chép từng khối code ra file tạm ngoài repo và chạy `python -m py_compile <file>`.
   - **Không gọi API thật**, vì tốn tiền của người dùng.
4. **Tự kiểm tra** theo danh sách "Bài đạt khi" bên dưới.
5. **Cập nhật** trạng thái bài trong `TIEN-DO.md` thành ✅ (hoặc ⚠️ nếu thiếu nguồn).
6. **Commit và push** ngay, gồm file bài và `TIEN-DO.md`:

```bash
git add bai-hoc/tuan-1/
git commit -m "bai-hoc(W1-A02): Your first API call"
git push
```

**Bài đạt khi:**

- [ ] Đúng đường dẫn và tên file trong `TIEN-DO.md`.
- [ ] Đủ các mục của mẫu, độ dài trong giới hạn.
- [ ] Thuật ngữ dùng đúng theo `THUAT-NGU.md`.
- [ ] Code (nếu có) qua `py_compile`, dùng model ID và tham số theo mục **Lưu ý API hiện hành**.
- [ ] Có mục Nguồn với link thật đã mở được.
- [ ] Không có câu nào chép hay dịch nguyên văn từ bài giảng.

## Quy tắc để không quá tải

1. **Một phiên, một nhóm bài.** Hết nhóm thì dừng. Phiên sau bắt đầu mới, đọc lại tiến độ từ file, không dựa vào trí nhớ của phiên trước.
2. **Trạng thái nằm trong file, không nằm trong đầu.** `TIEN-DO.md` là nguồn sự thật duy nhất về việc đã làm.
3. **Đọc ít, đúng chỗ.** Chỉ đọc trang của bài đang làm và vài trang tài liệu liên quan. Không tải toàn bộ khoá hay toàn bộ tài liệu vào context.
4. **Mẫu cố định, độ dài cố định.** Không tự thêm mục, không viết dài hơn giới hạn.
5. **Commit sau mỗi bài.** Nếu phiên bị ngắt giữa chừng, tối đa chỉ mất một bài.
6. **Gặp khó thì đánh dấu rồi đi tiếp.** Không tìm được nguồn sau 2 lần thử: viết phần chắc chắn, đánh dấu ⚠️, ghi lý do vào Ghi chú bàn giao, chuyển bài khác. Không bịa.
7. **Không làm việc ngoài phạm vi:** không sửa bài tuần khác, không sửa file chung, không refactor bài cũ, không tạo thêm công cụ hay script trong repo.

## Quy tắc nội dung

- **Viết lại bằng lời của mình.** Không chép hay dịch nguyên văn transcript, slide hay văn bản bài giảng. Trích dẫn nếu cần thì dưới 15 từ và để trong ngoặc kép. Code mẫu tự viết dựa trên tài liệu chính thức.
- **Không bịa nội dung bài giảng.** Nếu viết dựa trên tài liệu vì không xem được bài gốc, ghi rõ trong mục Nguồn: *"Viết dựa trên tài liệu chính thức, không xem được nội dung bài giảng."*
- **Thuật ngữ:**
  - Giữ tiếng Anh cho tên API, tham số và khái niệm kỹ thuật phổ biến (prompt, token, tool, agent…).
  - Lần đầu xuất hiện trong bài, kèm giải thích tiếng Việt ngắn.
  - Thuật ngữ mới chưa có trong `THUAT-NGU.md` thì ghi vào Ghi chú bàn giao, không sửa `THUAT-NGU.md`.
- **Văn phong:** câu ngắn, rõ ràng, xưng "bạn". Không dùng emoji làm tiêu đề.

### Bài trùng (↪)

Bài trùng nội dung với bài đã có ở chỗ khác: chỉ viết phần khác biệt hoặc bổ sung (100–250 từ), kèm link tương đối tới bài chính. Bài chính đã ghi trong cột Ghi chú.

## Lưu ý API hiện hành (11/2026)

Một số bài giảng được ghi hình trước các thay đổi API. Khi bài giảng khác tài liệu, **theo tài liệu** và thêm một dòng trong mục "Lưu ý" của bài.

- **Model ID mặc định trong code:** `claude-opus-5-5`. Các model khác: `claude-sonnet-5-5`, `claude-haiku-5-5`, `claude-fable-5-2`. Không thêm hậu tố ngày.
- **Thinking:** dùng `thinking: {type: "adaptive"}`. `budget_tokens` đã bị loại bỏ trên các model mới (trả lỗi 400). Trên Opus 5.5, thinking luôn bật, điều chỉnh bằng `output_config.effort` (mặc định `medium`).
- **Sampling:** các model mới không nhận `temperature`, `top_p`, `top_k` (lỗi 400). Bài "Temperature" giải thích khái niệm, rồi nói rõ thay đổi này.
- **Prefill** (điền sẵn đầu câu trả lời của assistant) không còn dùng được trên các model mới. Để ép định dạng, dùng structured outputs: `output_config: {format: {type: "json_schema", ...}}`, hoặc `client.messages.parse(...)` trong Python.
- **tool_choice:** kiểu `any` hoặc ép một tool cụ thể trả lỗi 400 trên Opus 5.5 và Sonnet 5.5. Dùng `auto` kết hợp `strict: true`.
- **Strict tool use:** `strict: true` đặt trên định nghĩa tool, schema cần `additionalProperties: false`.
- **Web search tool:** `web_search_20260209` trên các model hiện tại.
- **Computer use:** trên Claude API, model mới dùng `computer_toolset_20260801`.
- **Files API và Skills API** đã ra khỏi beta: `client.files.*`, không cần beta header.
- **MCP connector:** `mcp_servers` cùng tool `mcp_toolset`, beta `mcp-client-2025-11-20`.
- **Embeddings:** Anthropic không có API embedding riêng. Bài RAG ghi rõ bài gốc dùng nhà cung cấp nào.

Nếu nghi ngờ một chi tiết API, mở tài liệu chính thức để kiểm tra trước khi viết.

## Quy ước commit

- **Mỗi bài một commit:** `bai-hoc(W<tuần>-<mã>): <tên bài gốc>`. Ví dụ: `bai-hoc(W1-B1-07): Response streaming`.
- **Ghi chú bàn giao:** `bai-hoc(W<tuần>): ban giao nhom <nhóm>`.
- Push ngay sau mỗi commit. Push lỗi (mạng) thì tiếp tục commit, thử push lại cuối nhóm.
- **Không bao giờ:** `git push --force`, rebase hay sửa commit đã push, commit lên `main`.

## Khi gặp sự cố

| Tình huống | Cách xử lý |
|---|---|
| Trang bài học cần đăng nhập hoặc chỉ có video | Dùng tài liệu chính thức, ghi rõ trong mục Nguồn |
| Không tìm thấy bài trên trang khoá học | Đánh dấu ⚠️, ghi lại, làm bài tiếp theo |
| Code không qua `py_compile` | Sửa, tối đa 2 lần. Vẫn lỗi thì bỏ khối code đó, ghi chú trong bài |
| Bài gốc và tài liệu mâu thuẫn | Theo tài liệu, thêm dòng trong mục "Lưu ý" |
| Context sắp đầy giữa nhóm | Commit bài đang làm (nếu đạt), ghi bàn giao, dừng phiên |

## Sau khi xong một tuần

Người dùng làm bước này, hoặc giao cho một phiên riêng:

1. **Review:** đọc lướt các bài ⚠️ và vài bài ngẫu nhiên. Nên dùng một model mạnh hơn hoặc tự đọc.
2. **Mở PR:** `gh pr create --base main --head bai-hoc/tuan-N`.
3. **Sau khi merge, trên `main`:**
   - Gộp thuật ngữ mới từ Ghi chú bàn giao vào `THUAT-NGU.md`.
   - Thêm link `bai-hoc/tuan-N/` vào `README.md`.
4. **Dọn worktree:** `git worktree remove ../senior-interview-prep-tuan-N`.
