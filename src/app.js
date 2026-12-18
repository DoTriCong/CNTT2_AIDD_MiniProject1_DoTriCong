// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả, cho biết còn bản hay hết',
];

// normCode(' s03 ') -> 'S03': bỏ khoảng trắng hai đầu, viết hoa (mã không phân biệt hoa thường).
function normCode(text) {
  return String(text === undefined ? '' : text).trim().toUpperCase();
}

// Phiếu chưa trả (return_date là null).
function openLoans(loans) {
  return loans.filter(l => l.return_date === null);
}

// Số bản còn = copies trừ số phiếu chưa trả của sách đó.
function copiesLeft(book, loans) {
  return book.copies - openLoans(loans).filter(l => l.book === book.code).length;
}

// books: mỗi sách một dòng theo thứ tự trong books.json.
function cmdBooks() {
  const loans = readData('loans');
  const lines = readData('books').map(b => `${b.code} | ${b.name} | ${b.author} | còn ${copiesLeft(b, loans)}/${b.copies}`);
  return { code: 0, lines };
}

// overdue: phiếu chưa trả có hạn trước hôm nay; hạn sớm trước, cùng hạn thì theo mã phiếu.
function cmdOverdue() {
  const now = today();
  const late = openLoans(readData('loans'))
    .filter(l => l.due_date < now)
    .sort((a, b) => (a.due_date === b.due_date ? a.code.localeCompare(b.code) : a.due_date.localeCompare(b.due_date)));
  if (!late.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  return {
    code: 0,
    lines: late.map(l => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, now)} ngày`),
  };
}

// return <mã phiếu>: ghi return_date là hôm nay; trả sau hạn thì thêm số ngày trễ.
function cmdReturn(codeText) {
  const typed = String(codeText === undefined ? '' : codeText).trim();
  if (!typed) return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  const loans = readData('loans');
  const loan = loans.find(l => l.code === normCode(typed));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${typed}`] };
  if (loan.return_date !== null) return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  const now = today();
  loan.return_date = now;
  writeData('loans', loans);
  const late = daysBetween(loan.due_date, now);
  const suffix = late > 0 ? ` (trễ ${late} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`] };
}

// borrow <mã sách> <mã bạn đọc>: kiểm lỗi theo thứ tự của hợp đồng, hợp lệ thì thêm phiếu mới.
function cmdBorrow(bookText, readerText) {
  const bookTyped = String(bookText === undefined ? '' : bookText).trim();
  const readerTyped = String(readerText === undefined ? '' : readerText).trim();
  if (!bookTyped || !readerTyped) return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  const book = readData('books').find(b => b.code === normCode(bookTyped));
  if (!book) return { code: 1, errors: [`Không có sách ${bookTyped}`] };
  const reader = readData('readers').find(r => r.code === normCode(readerTyped));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${readerTyped}`] };
  const loans = readData('loans');
  const now = today();
  const held = openLoans(loans).filter(l => l.reader === reader.code);
  if (held.some(l => l.due_date < now)) return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  if (held.length >= 3) return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  if (copiesLeft(book, loans) <= 0) return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  const next = Math.max(0, ...loans.map(l => Number(l.code.replace(/\D/g, '')))) + 1;
  const loan = {
    code: 'PM' + String(next).padStart(3, '0'),
    book: book.code,
    reader: reader.code,
    borrow_date: now,
    due_date: addDays(now, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${loan.code}: ${loan.book} cho ${loan.reader}, hạn trả ${formatDate(loan.due_date)}`] };
}

// fold('Nguyễn Văn Hùng') -> 'nguyen van hung': bỏ dấu tiếng Việt, viết thường, bỏ khoảng trắng hai đầu.
function fold(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

// search <từ khóa>: sách có tên hoặc tác giả chứa từ khóa (bỏ dấu, không phân biệt hoa thường), theo thứ tự books.json.
function cmdSearch(words) {
  const typed = words.join(' ').trim();
  if (!typed) return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  const keyword = fold(typed);
  const loans = readData('loans');
  const found = readData('books').filter(b => fold(b.name).includes(keyword) || fold(b.author).includes(keyword));
  if (!found.length) return { code: 0, lines: [`Không có sách nào khớp "${typed}"`] };
  return {
    code: 0,
    lines: found.map(b => {
      const left = copiesLeft(b, loans);
      return `${b.code} | ${b.name} | ${b.author} | ${left > 0 ? `còn ${left}/${b.copies}` : 'hết bản'}`;
    }),
  };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Lệnh không có hoặc không biết: trả cách dùng, mã thoát 1.
function run(params) {
  const [command, ...args] = params;
  if (command === 'books') return cmdBooks();
  if (command === 'overdue') return cmdOverdue();
  if (command === 'return') return cmdReturn(args[0]);
  if (command === 'borrow') return cmdBorrow(args[0], args[1]);
  if (command === 'search') return cmdSearch(args);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
