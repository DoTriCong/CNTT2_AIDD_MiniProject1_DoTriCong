# Spec: thư viện câu lạc bộ Đọc sách (library)

Người duyệt: Đỗ Trí Công · Trạng thái: đã duyệt

Bốn lệnh `books`, `borrow`, `return`, `overdue` làm đúng `docs/contract.md`. Phần chị Ngọc chưa rõ ("các bạn hay hỏi có sách về chủ đề này chủ đề kia không") chốt thành lệnh mới `search <từ khóa>`.

## Các cách đã cân nhắc

- Tìm theo chủ đề bằng thêm trường `topic` vào `books.json`: loại, vì phải sửa `data/` và chị Ngọc chưa có danh sách chủ đề.
- Lệnh `search` tìm theo từ khóa trong tên sách và tên tác giả, bỏ dấu, không phân biệt hoa thường: chọn, vì chị chỉ cần "gõ một chữ là ra", gõ không dấu, và hỏi cả "sách của thầy Hùng".
- Lệnh `search` có lọc, phân trang, sắp xếp: loại, thư viện chỉ có mấy chục cuốn.

## User story

Là chị Ngọc, thủ thư câu lạc bộ, mình muốn gõ một từ khóa (tên sách, chủ đề trong tên sách hoặc tên tác giả) để thấy ngay những sách khớp kèm còn bản hay hết, để trả lời các bạn "còn" hay "hết" mà không phải dò sổ, và mượn, trả, xem sách quá hạn đúng quy định của câu lạc bộ.

## Tiêu chí chấp nhận

Mọi lệnh chạy bằng `node scripts/try.js` (hôm nay 18/12/2026, chạy trên bản sao dữ liệu).

### Bốn lệnh của hợp đồng

1. Xem sách: `node scripts/try.js books` in mỗi sách một dòng theo thứ tự trong tệp dữ liệu sách, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.
2. Mượn hợp lệ: `node scripts/try.js borrow S03 BD05` in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0. BD05 có phiếu hạn đúng hôm nay (PM008) nhưng chưa quá hạn nên vẫn được mượn.
3. Mã gõ chữ thường: `node scripts/try.js borrow s03 bd05` in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
4. Mượn xong số bản giảm: `node scripts/try.js borrow S03 BD05 + books` in dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0.
5. Mượn thiếu tham số: `node scripts/try.js borrow S01` in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1.
6. Không có sách: `node scripts/try.js borrow S99 BD01` in `Không có sách S99`, mã thoát 1.
7. Không có bạn đọc: `node scripts/try.js borrow S01 BD09` in `Không có bạn đọc BD09`, mã thoát 1.
8. Bạn đọc có phiếu quá hạn: `node scripts/try.js borrow S05 BD04` in `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
9. Bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` in `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
10. Sách hết bản: `node scripts/try.js borrow S02 BD05` in `Sách S02 đã hết bản`, mã thoát 1.
11. Thứ tự kiểm lỗi (quá hạn trước hết bản): `node scripts/try.js borrow S02 BD04` in `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
12. Báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` in dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0.
13. Trả đúng hạn: `node scripts/try.js return PM004` in `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
14. Trả trễ, mã chữ thường: `node scripts/try.js return pm003` in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0.
15. Phiếu đã trả: `node scripts/try.js return PM001` in `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.
16. Không có phiếu: `node scripts/try.js return PM999` in `Không có phiếu PM999`, mã thoát 1.
17. Phiếu quá hạn: `node scripts/try.js overdue` in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` rồi `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0. Phiếu PM008 hạn đúng hôm nay không có trong danh sách.
18. Trả hết thì không còn quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` in `Không có phiếu quá hạn`, mã thoát 0.
19. Không gõ lệnh đúng hoặc lệnh lạ: `node scripts/try.js xoa` in `Cách dùng:` và có dòng cho lệnh `search <từ khóa>`, mã thoát 1.

### Lệnh mới `search <từ khóa>`

20. Tìm theo tên sách, gõ không dấu: `node scripts/try.js search mang` in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0.
21. Tìm theo tác giả, gõ không dấu, chữ thường: `node scripts/try.js search hung` in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0.
22. Gõ chữ hoa có dấu vẫn khớp: `node scripts/try.js search MẠNG` in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0.
23. Nhiều sách khớp, theo thứ tự trong tệp dữ liệu sách, sách hết bản in `hết bản`: `node scripts/try.js search du lieu` in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết bản` rồi `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, mã thoát 0.
24. Không có sách khớp (không phải lỗi người dùng): `node scripts/try.js search xyz` in `Không có sách nào khớp "xyz"`, mã thoát 0.
25. Thiếu từ khóa: `node scripts/try.js search` in `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
26. Tìm xong dữ liệu không đổi: `node scripts/try.js search mang + books` in dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0.

### Trường hợp biên của hợp đồng

27. Hôm nay lấy bằng hàm `today()`: với hôm nay là 23/12/2026 (biến môi trường `TODAY`) thì lệnh overdue thêm phiếu PM002 hạn 22/12/2026; phiếu hạn đúng hôm nay không quá hạn. Kiểm bằng tay với `TODAY=2026-12-23`, không nằm trong các tiêu chí chạy tự động.
28. Lệnh lỗi thì chỉ in bằng `console.error`, không in gì bằng `console.log`; lệnh thành công mã thoát 0.

## Ngoài phạm vi

- Thêm sách mới, sửa tên sách, thêm bạn đọc: chị Ngọc tự sửa tệp trong `data/`, chưa cần lệnh.
- Tìm theo chủ đề thật sự (trường `topic`, thể loại): `search` chỉ khớp chữ trong tên sách và tên tác giả.
- Phân trang, sắp xếp, lọc "chỉ sách còn bản" cho `search`.
- Phạt tiền trễ hạn, gia hạn, đặt trước sách.
