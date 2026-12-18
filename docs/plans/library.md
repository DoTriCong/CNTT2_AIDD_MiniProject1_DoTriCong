# Plan: thư viện câu lạc bộ Đọc sách (library)

**Spec:** `docs/specs/library.md`

Chỉ sửa `src/app.js`. Dữ liệu qua `readData`, `writeData` của `src/store.js`; ngày qua `src/dates.js`. Không sửa `data/`, `test/contract.test.js`, `docs/contract.md`; không `git commit`, không `npm install`. Thử lệnh bằng `node scripts/try.js`. Mỗi task xong thì dừng để đọc diff.

### Task 1: lệnh `books` và hàm dùng chung

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` (`src/store.js`), `today`, `addDays`, `daysBetween`, `formatDate` (`src/dates.js`).
- Produces: `normCode(text)` (bỏ khoảng trắng hai đầu, viết hoa), `openLoans(loans)` (phiếu chưa trả), `copiesLeft(book, loans)` (số bản còn), `cmdBooks()`; `run` chuyển lệnh `books` sang `cmdBooks`, lệnh khác vẫn in cách dùng, mã thoát 1.

Các bước:
1. Thêm `require` cho `./store` và `./dates`.
2. Viết `normCode`, `openLoans`, `copiesLeft` và `cmdBooks` in `<mã> | <tên> | <tác giả> | còn <còn>/<số bản>` mỗi sách một dòng theo thứ tự `books.json`.
3. Trong `run`, lệnh `books` gọi `cmdBooks`; lệnh khác trả cách dùng như cũ.
4. Dừng để đọc `git diff`.

Run: `node scripts/try.js books`
Expected: 8 dòng, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng thứ hai `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, rồi `mã thoát 0`.

Run: `node scripts/try.js xoa`
Expected: dòng đầu `Cách dùng:`, rồi `mã thoát 1`.

Run: `npm test`
Expected: `# pass 4` (hai ca cách dùng, ca `books` và ca `borrow` báo lỗi giữ nguyên dữ liệu), `# fail 14`.

### Task 2: lệnh `overdue`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `openLoans` (Task 1), `today`, `daysBetween`, `formatDate`.
- Produces: `cmdOverdue()`; `run` chuyển lệnh `overdue` sang `cmdOverdue`.

Các bước:
1. Lấy phiếu chưa trả có `due_date` nhỏ hơn `today()` (hạn đúng hôm nay chưa quá hạn).
2. Sắp theo `due_date` tăng dần, cùng hạn thì theo mã phiếu.
3. In `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`; không có phiếu nào thì in `Không có phiếu quá hạn`.
4. Dừng để đọc `git diff`.

Run: `node scripts/try.js overdue`
Expected: hai dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, không có PM008, rồi `mã thoát 0`.

Run: `npm test`
Expected: `# pass 5` (thêm ca `overdue: phiếu quá hạn, hạn sớm trước`), `# fail 13`.

### Task 3: lệnh `return`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normCode`, `readData`, `writeData`, `today`, `daysBetween`, `formatDate`.
- Produces: `cmdReturn(code)`; `run` chuyển lệnh `return` sang `cmdReturn`.

Các bước:
1. Thiếu mã phiếu: lỗi `Cách dùng: node src/app.js return <mã phiếu>`.
2. Mã phiếu so sau `normCode`; không có phiếu: `Không có phiếu <đúng chữ đã gõ, bỏ khoảng trắng hai đầu>`.
3. Phiếu đã trả: `Phiếu <mã> đã trả ngày <dd/mm/yyyy của return_date>`.
4. Hợp lệ: ghi `return_date` là `today()` bằng `writeData('loans', ...)`, in `Đã trả phiếu <mã>: <mã sách> của <mã bạn đọc>`, thêm ` (trễ <n> ngày)` khi `today()` sau `due_date`.
5. Dừng để đọc `git diff`.

Run: `node scripts/try.js return PM004`
Expected: `Đã trả phiếu PM004: S03 của BD03`, rồi `mã thoát 0`.

Run: `node scripts/try.js return pm003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, rồi `mã thoát 0`.

Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, rồi `mã thoát 1`.

Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999`, rồi `mã thoát 1`.

Run: `node scripts/try.js return`
Expected: `Cách dùng: node src/app.js return <mã phiếu>`, rồi `mã thoát 1`.

Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: dòng cuối trước `mã thoát 0` là `Không có phiếu quá hạn`.

Run: `npm test`
Expected: `# pass 10`, `# fail 8`.

### Task 4: lệnh `borrow`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normCode`, `openLoans`, `copiesLeft` (Task 1), `readData`, `writeData`, `today`, `addDays`, `formatDate`.
- Produces: `cmdBorrow(bookCode, readerCode)`; `run` chuyển lệnh `borrow` sang `cmdBorrow`.

Các bước:
1. Kiểm lỗi theo đúng thứ tự: thiếu tham số (`Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`), không có sách (`Không có sách <chữ đã gõ>`), không có bạn đọc (`Không có bạn đọc <chữ đã gõ>`), có phiếu quá hạn (`<mã> có sách quá hạn, cần trả trước khi mượn`), đang giữ 3 cuốn (`<mã> đang mượn 3 cuốn, không mượn thêm được`), sách hết bản (`Sách <mã> đã hết bản`).
2. Hợp lệ: mã phiếu mới là số lớn nhất của các phiếu cộng 1, viết đủ 3 chữ số; thêm phiếu với `borrow_date` là `today()`, `due_date` là `addDays(today(), 14)`, `return_date` là `null`; ghi bằng `writeData('loans', ...)`.
3. In `Đã tạo phiếu <mã phiếu>: <mã sách> cho <mã bạn đọc>, hạn trả <dd/mm/yyyy>`.
4. Dừng để đọc `git diff`.

Run: `node scripts/try.js borrow S03 BD05`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, rồi `mã thoát 0`.

Run: `node scripts/try.js borrow s03 bd05 + books`
Expected: có dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, rồi `mã thoát 0`.

Run: `node scripts/try.js borrow S02 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản`, rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S99 BD01`
Expected: `Không có sách S99`, rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S01 BD09`
Expected: `Không có bạn đọc BD09`, rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S01`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, rồi `mã thoát 1`.

Run: `npm test`
Expected: `# pass 18`, `# fail 0`.

### Task 5: lệnh `search <từ khóa>`

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `copiesLeft` (Task 1), `readData`.
- Produces: `fold(text)` (bỏ dấu tiếng Việt, `đ` thành `d`, viết thường, bỏ khoảng trắng hai đầu), `cmdSearch(words)`; `run` chuyển lệnh `search` sang `cmdSearch`.

Các bước:
1. Từ khóa là mọi chữ sau `search` nối bằng một dấu cách, qua `fold`.
2. Duyệt `books.json` theo thứ tự; sách khớp khi `fold(tên)` hoặc `fold(tác giả)` chứa từ khóa.
3. Mỗi sách khớp một dòng `<mã> | <tên> | <tác giả> | còn <còn>/<số bản>`, hoặc `hết bản` ở cuối dòng khi không còn bản nào (`<mã> | <tên> | <tác giả> | hết bản`).
4. Không sách nào khớp: in `Không có sách nào khớp "<từ khóa đã gõ>"`, mã thoát 0.
5. Dừng để đọc `git diff`.

Run: `node scripts/try.js search mang`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, rồi `mã thoát 0`.

Run: `node scripts/try.js search hung`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, rồi `mã thoát 0`.

Run: `node scripts/try.js search MẠNG`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, rồi `mã thoát 0`.

Run: `node scripts/try.js search du lieu`
Expected: hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết bản` rồi `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, rồi `mã thoát 0`.

Run: `node scripts/try.js search xyz`
Expected: `Không có sách nào khớp "xyz"`, rồi `mã thoát 0`.

Run: `node scripts/try.js search mang + books`
Expected: dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` có trong kết quả của lệnh `books`, rồi `mã thoát 0`.

### Task 6: `search` thiếu từ khóa, khối cách dùng, AGENTS.md

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `cmdSearch` (Task 5), `USAGE` trong `src/app.js`.
- Produces: `search` không từ khóa báo lỗi; `USAGE` có dòng `search`; mục `## Lệnh` của `AGENTS.md` có lệnh thử `search`.

Các bước:
1. `search` không có từ khóa (hoặc chỉ toàn khoảng trắng): lỗi `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
2. Thêm vào cuối `USAGE` một dòng bắt đầu bằng `  node src/app.js search <từ khóa>` mô tả tìm sách theo tên hoặc tác giả.
3. Thêm vào mục `## Lệnh` của `AGENTS.md` một dòng gạch đầu dòng với `node scripts/try.js search mang`.
4. Dừng để đọc `git diff`.

Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>`, rồi `mã thoát 1`.

Run: `node scripts/try.js xoa`
Expected: dòng đầu `Cách dùng:`, có dòng bắt đầu bằng `  node src/app.js search <từ khóa>`, rồi `mã thoát 1`.

Run: `npm test`
Expected: `# pass 18`, `# fail 0`.
