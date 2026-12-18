# AGENTS.md: repo library (thư viện câu lạc bộ Đọc sách)

## Lệnh

- `npm test`: chạy bộ test hợp đồng `test/contract.test.js`.
- `node scripts/try.js books`: thử lệnh trên bản sao dữ liệu, hôm nay là 18/12/2026, in kết quả và dòng `mã thoát N`.
- `node scripts/try.js borrow S03 BD05 + books`: nhiều lệnh nối bằng dấu `+`, chạy lần lượt trên cùng một bản sao.
- `node scripts/try.js search mang`: tìm sách theo tên hoặc tác giả, gõ không dấu cũng được.
- `TODAY=2026-12-23 node scripts/try.js overdue`: thử với ngày khác.

## Cấu trúc thư mục

- `src/app.js`: hàm `run(params)` nhận lệnh, trả `{ code, lines, errors }`.
- `src/store.js`: `readData(name)`, `writeData(name, array)` đọc ghi `data/*.json`.
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate`.
- `data/`: `books.json`, `readers.json`, `loans.json` (dữ liệu thật của thư viện).
- `docs/contract.md`: hợp đồng 4 lệnh; `docs/specs/`, `docs/plans/`: spec và plan.

## Quy ước code

- Node thuần, CommonJS (`require`), không cài gói npm.
- Đọc ghi dữ liệu chỉ qua `readData`, `writeData`; hôm nay chỉ lấy bằng `today()`, không dùng `new Date()` trực tiếp.
- Thành công in bằng `lines` (mã thoát 0); lỗi người dùng gõ là đúng một câu trong `errors`, mã thoát 1, dữ liệu không đổi.
- Câu in ra và câu lỗi đúng từng chữ như `docs/contract.md`; mã gõ vào bỏ khoảng trắng hai đầu và không phân biệt hoa thường, in ra dùng mã viết hoa.
- Ngày in ra dạng `dd/mm/yyyy` qua `formatDate`.
- Thêm lệnh mới thì thêm một dòng vào khối `USAGE` và vào mục Lệnh của tệp này.

## Không được làm

- Không sửa tay `data/`; thử lệnh ghi dữ liệu bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/`, `package.json`.
- Không cài gói npm (`npm install`).
- Không tự `git commit`; người làm tự đọc diff rồi commit.
- Không làm việc ngoài task được giao.
