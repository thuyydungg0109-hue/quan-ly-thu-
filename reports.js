// reports.js: In bảng, danh sách và báo cáo độc giả.
// Mở cửa sổ in; báo nếu trình duyệt chặn cửa sổ bật lên.
function moCuaSoIn() {
  const cuaSo = window.open("", "_blank");
  if (!cuaSo) hienThongBao("Trình duyệt đang chặn cửa sổ in. Hãy cho phép cửa sổ bật lên.");
  return cuaSo;
}
// Gọi lệnh in từ trang chính (không nhúng thẻ script vào nội dung in).
function inCuaSo(cuaSo) {
  cuaSo.focus();
  setTimeout(() => cuaSo.print(), 300);
}
/*
FILE: reports.js
CHỨC NĂNG: IN DANH SÁCH VÀ BÁO CÁO
CÁC CÔNG VIỆC CHÍNH:
1. In các bảng dữ liệu.
2. In danh sách sách và độc giả.
3. Tạo báo cáo lịch sử mượn sách của độc giả.
4. Hiển thị thông tin và trạng thái mượn sách.
5. Mở cửa sổ in báo cáo.
*/
// In bảng hoặc thẻ bằng bản sao để không làm thay đổi giao diện đang mở.
function inMuc(tieuDe, maBang) {
  const bang = document.getElementById(maBang).cloneNode(true);
  bang.querySelectorAll(".admin-only").forEach(muc => muc.remove());
  bang.querySelectorAll("button").forEach(nut => nut.remove());
  const cuaSoIn = moCuaSoIn();
  if (!cuaSoIn) return;
  let html = '<html><head><title>' + thoatKyTuHTML(tieuDe) + '</title>';
  html += '<style>body{font-family:Arial;padding:20px}h2{text-align:center}';
  html += 'table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:8px}';
  html += '</style></head><body><h2>' + thoatKyTuHTML(tieuDe) + '</h2>';
  html += bang.outerHTML;
  html += '</body></html>';
  cuaSoIn.document.write(html);
  cuaSoIn.document.close();
  inCuaSo(cuaSoIn);
}

function inLuoi(maLuoi, tieuDe) {
  inLuoiThe(maLuoi, tieuDe, "entity-grid", "entity-card");
}

function inDanhSachDocGia() {
  inLuoiThe("readerList", "DANH SÁCH ĐỘC GIẢ", "reader-grid", "reader-card");
}
function inDanhSachSach() {
  inLuoiThe("bookList", "DANH SÁCH SÁCH", "book-grid", "book-card");
}
function inLuoiThe(maLuoi, tieuDe, lopLuoi, lopThe) {
  const cacThe = document.getElementById(maLuoi).cloneNode(true);
  cacThe.querySelectorAll("button").forEach(nut => nut.remove());
  const cuaSoIn = moCuaSoIn();
  if (!cuaSoIn) return;
  let html = '<html><head><title>' + thoatKyTuHTML(tieuDe) + '</title>';
  html += '<style>body{font-family:Arial;padding:20px}.' + lopLuoi;
  html += '{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.' + lopThe;
  html += '{border:1px solid #999;border-radius:6px;padding:12px;font-size:13px;line-height:1.5}';
  html += '.book-card{text-align:center}.book-card p{text-align:left}';
  html += '.book-image{width:90px;height:120px;object-fit:cover}</style></head><body><h2>';
  html += thoatKyTuHTML(tieuDe) + '</h2>';
  html += cacThe.outerHTML;
  html += '</body></html>';
  cuaSoIn.document.write(html);
  cuaSoIn.document.close();
  inCuaSo(cuaSoIn);
}

function inBaoCaoDocGia(ma) {
  const docGia = coSoDuLieu.readers.find(muc => muc.id === ma);
  if (!docGia) return;
  let htmlPhieuMuon = "";
  coSoDuLieu.borrows.filter(phieuMuon => phieuMuon.readerId === ma).forEach((phieuMuon, viTri) => {
    const sach = coSoDuLieu.books.find(muc => muc.id === phieuMuon.bookId) || {};
    const trangThai = (() => {
      if (phieuMuon.returned) return "Đã trả";
      return "Đang mượn";
    })();
    htmlPhieuMuon += '<tr><td>' + (viTri + 1) + '</td><td>' + thoatKyTuHTML(phieuMuon.id) +
      '</td><td>' + thoatKyTuHTML(sach.name || "") + '</td><td>' + phieuMuon.quantity +
      '</td><td>' + thoatKyTuHTML(phieuMuon.borrowDate) + '</td><td>' +
      thoatKyTuHTML(phieuMuon.dueDate) + '</td><td>' +
      trangThai + '</td></tr>';
  });
  const cuaSoIn = moCuaSoIn();
  if (!cuaSoIn) return;
  let html = '<html><head><title>Phiếu thống kê sách đã mượn</title>';
  html += '<style>body{font-family:Arial;padding:20px}h2{text-align:center}';
  html += 'table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:8px}';
  html += '</style></head><body><h2>PHIẾU THỐNG KÊ SÁCH ĐÃ MƯỢN</h2>';
  html += '<p><strong>Mã:</strong> ' + thoatKyTuHTML(docGia.id);
  html += ' | <strong>Tên:</strong> ' + thoatKyTuHTML(docGia.name) + '</p>';
  html += '<table><thead><tr><th>STT</th><th>Mã mượn</th><th>Tên sách</th>';
  html += '<th>Số lượng</th><th>Ngày mượn</th><th>Hẹn trả</th><th>Trạng thái</th>';
  html += '</tr></thead><tbody>' + htmlPhieuMuon + '</tbody></table>';
  html += '</body></html>';
  cuaSoIn.document.write(html);
  cuaSoIn.document.close();
  inCuaSo(cuaSoIn);
}

