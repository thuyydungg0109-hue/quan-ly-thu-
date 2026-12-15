/*
FILE: display.js
CHỨC NĂNG: HIỂN THỊ VÀ QUẢN LÝ DỮ LIỆU THƯ VIỆN
CÁC CÔNG VIỆC CHÍNH:
1. Thống kê tổng số sách, độc giả và người đang mượn.
2. Hiển thị biểu đồ thống kê và làm mới dữ liệu.
3. Hiển thị thể loại, nhà xuất bản, khoa và ngành.
4. Hiển thị thông tin độc giả và tình trạng mượn sách.
5. Hiển thị danh sách sách, hình ảnh và tìm kiếm sách.
6. Hiển thị phiếu mượn và trạng thái mượn sách.
7. Hiển thị phiếu trả, ngày trả và trạng thái sách.
8. Tính tiền phạt quá hạn và số tiền chưa thanh toán.
9. Xác nhận thanh toán tiền phạt và trả sách.
10. Lưu dữ liệu và cập nhật giao diện sau thao tác.
*/
// Thống kê tổng số sách, độc giả và người đang mượn.
function hienThiTongQuan() {
  const homNay = layNgayHienTai();
  let tongSach = 0;
  for (const sach of coSoDuLieu.books) {
    tongSach += Number(sach.quantity) || 0;
  }
  // Số cuốn đang được mượn và số phiếu đã quá hạn (chỉ tính phiếu chưa trả).
  let cuonDangMuon = 0;
  let phieuQuaHan = 0;
  for (const phieuMuon of coSoDuLieu.borrows) {
    if (!phieuMuon.returned) {
      cuonDangMuon += Number(phieuMuon.quantity) || 1;
      if (phieuMuon.dueDate < homNay) phieuQuaHan++;
    }
  }
  const conTrongKho = tongSach - cuonDangMuon;

  // Mỗi cột đổi theo thao tác: nhập sách, mượn, trả, quá hạn, thêm độc giả.
  const duLieuBieuDo = [
    ["Tổng sách", tongSach, "#4e73df"],
    ["Còn trong kho", conTrongKho, "#36b9cc"],
    ["Cuốn đang mượn", cuonDangMuon, "#1cc88a"],
    ["Phiếu quá hạn", phieuQuaHan, "#f6c23e"],
    ["Độc giả", coSoDuLieu.readers.length, "#e74a3b"]
  ];

  let giaTriLonNhat = laySoLonNhat(duLieuBieuDo.map(cot => cot[1]));
  if (giaTriLonNhat < 1) giaTriLonNhat = 1;

  // Chiều cao tối đa 120px; số nằm phía trên cột nên cột nhỏ vẫn nhìn thấy và so sánh được.
  let html = "";
  for (const [ten, soLuong, mau] of duLieuBieuDo) {
    const chieuCao = Math.max(0, soLuong) / giaTriLonNhat * 120;
    html += '<div class="overview-bar">';
    html += '<div class="overview-bar-value">' + soLuong + '</div>';
    html += '<div class="overview-bar-fill" style="height:' + chieuCao.toFixed(1) +
      'px;background:' + mau + '"></div>';
    html += '<div class="overview-bar-label">' + ten + '</div>';
    html += '</div>';
  }
  document.getElementById("overviewChart").innerHTML = html;
}
function laySoLonNhat(cacGiaTri) {
  let soLonNhat = 0;
  for (const giaTri of cacGiaTri) {
    if (giaTri > soLonNhat) {
      soLonNhat = giaTri;
    }
  }
  return soLonNhat;
}
function lamMoiToanBoDuLieu() {
  hienThiTatCa();
  hienThongBao("Đã làm mới dữ liệu.");
}
// Các hàm dùng chung để tra cứu tên, tạo nút thao tác và vẽ bảng.
function layTenTheoMa(danhSach, ma) {
  for (let i = 0; i < danhSach.length; i++) {
    if (danhSach[i].id === ma) {
      return danhSach[i].name;
    }
  }
  return "";
}
function taoNutThaoTac(loaiDuLieu, ma) {
  if (!laQuanTriVien()) 
    return ""; // laQuanTriVien(): kiểm tra người dùng có phải quản trị viên không.
  // Khai báo biến html để chứa chuỗi HTML.
  let html = '<td class="admin-only">';
  // html += nối thêm nội dung vào biến html.
  html += '<button class="icon-btn icon-edit" onclick="moHopThoai(\'' + loaiDuLieu + '\',\'' +
    ma + '\')">Sửa</button>';
  html += '<button class="icon-btn icon-delete" onclick="xoaMuc(\'' + loaiDuLieu + '\',\'' +
    ma + '\')">Xóa</button>';
  html += '</td>';
  return html;
}
function hienThiBang(loaiDuLieu, maThanBang, cacCot) {
  // Tạo một biến rỗng để chứa nội dung HTML sẽ được tạo ra.
  let html = "";
  coSoDuLieu[loaiDuLieu].forEach(muc => {
    html += '<article class="entity-card">';
    cacCot.forEach(cot => {
      html += '<p>' + thoatKyTuHTML(cot(muc)) + '</p>';
    });
    if (laQuanTriVien()) {
      html += '<button class="btn btn-blue btn-sm" onclick="moHopThoai(\'' + loaiDuLieu +
        '\',\'' + muc.id + '\')">Sửa</button>' +
        '<button class="btn btn-red btn-sm" onclick="xoaMuc(\'' + loaiDuLieu +
        '\',\'' + muc.id + '\')">Xóa</button>';
    }
    html += '</article>';
  });
  document.getElementById(maThanBang).innerHTML =
    html || '<p class="empty">Chưa có dữ liệu</p>';
}
function hienThiTheLoai() {
  let html = "";
  coSoDuLieu.categories.forEach(theLoai => {
    html += '<tr><td>' + thoatKyTuHTML(theLoai.id) + '</td><td>' +
      thoatKyTuHTML(theLoai.name) + '</td>' +
      taoNutThaoTac("categories", theLoai.id) + '</tr>';
  });
  document.getElementById("categoryList").innerHTML =
    html || '<tr><td colspan="3" class="empty">Chưa có dữ liệu</td></tr>';
}
function hienThiNhaXuatBan() {
  let html = "";
  coSoDuLieu.publishers.forEach(nhaXuatBan => {
    html += '<tr><td>' + thoatKyTuHTML(nhaXuatBan.id) + '</td><td>' +
      thoatKyTuHTML(nhaXuatBan.name) + '</td><td>' +
      thoatKyTuHTML(nhaXuatBan.address) + '</td><td>' +
      thoatKyTuHTML(nhaXuatBan.phone) + '</td>' +
      taoNutThaoTac("publishers", nhaXuatBan.id) + '</tr>';
  });
  document.getElementById("publisherList").innerHTML =
    html || '<tr><td colspan="5" class="empty">Chưa có dữ liệu</td></tr>';
}
function hienThiKhoa() {
  hienThiBang("faculties", "facultyList", [muc => muc.id, muc => muc.name]);
}
function hienThiNganh() {
  hienThiBang("majors", "majorList", [
    muc => muc.id, muc => muc.name, muc => layTenTheoMa(coSoDuLieu.faculties, muc.facultyId)
  ]);
}

function hienThiDocGia() {
  let html = "";
  // Duyệt danh sách độc giả.
  for (let i = 0; i < coSoDuLieu.readers.length; i++) {
    let docGia = coSoDuLieu.readers[i];
    let tongSoLuong = 0;
    let soLuongDangMuon = 0;
    // Duyệt danh sách phiếu mượn.
    for (let j = 0; j < coSoDuLieu.borrows.length; j++) {
      let phieuMuon = coSoDuLieu.borrows[j];
      // Kiểm tra phiếu mượn thuộc độc giả hiện tại.
      if (phieuMuon.readerId === docGia.id) {
        let soLuong = 1;
        if (phieuMuon.quantity) {
          soLuong = Number(phieuMuon.quantity);
        }
        // Tính tổng số sách đã mượn.
        tongSoLuong = tongSoLuong + soLuong;
        // Tính số sách chưa trả.
        if (!phieuMuon.returned) {
          soLuongDangMuon = soLuongDangMuon + soLuong;
        }
      }
    }
    // Tạo dòng thông tin độc giả.
    html += '<tr>';
    html += '<td>' + thoatKyTuHTML(docGia.id) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.name) + '</td>';
    html += '<td>' + thoatKyTuHTML(layTenTheoMa(coSoDuLieu.faculties, docGia.facultyId)) + '</td>';
    html += '<td>' + thoatKyTuHTML(layTenTheoMa(coSoDuLieu.majors, docGia.majorId)) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.position) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.gender) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.birthYear) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.address) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.phone) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.email) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.hometown) + '</td>';
    html += '<td><strong>' + tongSoLuong + ' cuốn</strong></td>';
    html += '<td><strong>' + soLuongDangMuon + ' cuốn</strong></td>';
    html += '<td><button class="btn btn-green btn-sm" onclick="inBaoCaoDocGia(\'' +
      docGia.id + '\')">In phiếu</button></td>';
    html += '</tr>';
  }
  // Nếu không có độc giả thì hiển thị thông báo.
  if (html === "") {
    html = '<tr><td colspan="14" class="empty">Chưa có dữ liệu</td></tr>';
  }
  // Hiển thị dữ liệu lên bảng.
  document.getElementById("readerList").innerHTML = html;
}
function hienThiSach(danhSach) {
  let sachTrongDanhSach = danhSach;
  // Nếu không truyền danh sách thì lấy tất cả sách.
  if (!sachTrongDanhSach) {
    sachTrongDanhSach = locSach(); // giữ nguyên từ khóa tìm kiếm khi vẽ lại
  }

  let html = "";
  // Duyệt danh sách sách.
  for (let i = 0; i < sachTrongDanhSach.length; i++) {
    let sach = sachTrongDanhSach[i];
    html += '<tr>';
    html += '<td>' + taoTheHinhAnhSach(sach) + '</td>';
    html += '<td>' + thoatKyTuHTML(sach.id) + '</td>';
    html += '<td><strong>' + thoatKyTuHTML(sach.name) + '</strong></td>';
    html += '<td>' + thoatKyTuHTML(sach.author) + '</td>';
    html += '<td>' +
      thoatKyTuHTML(layTenTheoMa(coSoDuLieu.categories, sach.categoryId)) +
      '</td>';
    html += '<td>' +
      thoatKyTuHTML(layTenTheoMa(coSoDuLieu.publishers, sach.publisherId)) +
      '</td>';
    html += '<td>' + sach.quantity + '</td>';
    html += '<td>' + laySoLuongSachConLai(sach) + '</td>';
    html += taoNutThaoTac("books", sach.id);
    html += '</tr>';
  }
  // Nếu không có sách thì hiển thị thông báo.
  if (html === "") {
    html = '<tr><td colspan="9" class="empty">Không tìm thấy sách</td></tr>';
  }

  // Hiển thị danh sách sách lên giao diện.
  document.getElementById("bookList").innerHTML = html;
}
// Tìm kiếm sách theo mã, tên hoặc tác giả (từ khóa rỗng = tất cả).
function locSach() {
  const tuKhoa = document.getElementById("searchBook").value.trim().toLowerCase();
  return coSoDuLieu.books.filter(sach =>
    String(sach.id || "").toLowerCase().includes(tuKhoa) ||
    String(sach.name || "").toLowerCase().includes(tuKhoa) ||
    String(sach.author || "").toLowerCase().includes(tuKhoa));
}
function timKiemSach() {
  hienThiSach(locSach());
}
// Bắt sự kiện khi người dùng nhập từ khóa.
document.getElementById("searchBook").addEventListener("input", timKiemSach);
// Tình trạng mượn, ngày trả và tiền phạt (5.000 đồng/ngày được tính trong data.js).
function trangThaiMuon(phieuMuon) {
  let trangThai = "";
  // Nếu sách đã được trả.
  if (phieuMuon.returned === true) {
    trangThai = '<span class="badge badge-returned">Đã trả sách</span>';
  }
  // Nếu sách chưa trả và đã quá hạn.
  else if (phieuMuon.dueDate < layNgayHienTai()) {
    trangThai = '<span class="badge badge-overdue">Hết hạn mượn</span>';
  }
  // Nếu sách chưa trả và chưa quá hạn.
  else {
    trangThai = '<span class="badge badge-borrowing">Đang mượn</span>';
  }
  return trangThai;
}
function taoTheHinhAnhSach(sach) {
  let html = ""; // Tạo biến để lưu mã HTML.
  // Kiểm tra sách có tồn tại và có ảnh không.
  if (sach === null || sach === undefined || sach.image === "") {
    html = '<span class="book-image-placeholder">Không có ảnh</span>';
  }
  else {
    // Tạo thẻ hiển thị ảnh sách.
    html = '<img class="book-image" src="' +
      thoatKyTuHTML(sach.image) +
      '" alt="' +
      thoatKyTuHTML(sach.name) +
      // onerror: nếu ảnh bị lỗi hoặc không tải được thì chuyển sang ảnh mặc định.
      '" onerror="this.onerror=null;this.src=\'images/book-placeholder.svg\'">';
  }
  return html; // Trả mã HTML về nơi gọi hàm.
}

function hienThiPhieuMuon() {
  let html = "";
  // Duyệt danh sách phiếu mượn.
  for (let i = 0; i < coSoDuLieu.borrows.length; i++) {
    let phieuMuon = coSoDuLieu.borrows[i];
    let docGia = {};
    let sach = {};
    // Tìm độc giả theo mã độc giả.
    for (let j = 0; j < coSoDuLieu.readers.length; j++) {
      if (coSoDuLieu.readers[j].id === phieuMuon.readerId) {
        docGia = coSoDuLieu.readers[j];
        break;
      }
    }
    // Tìm sách theo mã sách.
    for (let j = 0; j < coSoDuLieu.books.length; j++) {
      if (coSoDuLieu.books[j].id === phieuMuon.bookId) {
        sach = coSoDuLieu.books[j];
        break;
      }
    }
    // Kiểm tra người tạo phiếu.
    let nguoiTao = "Quản trị viên";
    if (phieuMuon.createdBy) {
      nguoiTao = phieuMuon.createdBy;
    }
    // Tạo dòng thông tin phiếu mượn.
    html += '<tr>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.id) + '</td>';
    html += '<td><strong>' + thoatKyTuHTML(docGia.name) +
      '</strong><br>' + thoatKyTuHTML(docGia.email) + '</td>';
    html += '<td>' + thoatKyTuHTML(nguoiTao) + '</td>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.borrowDate) + '</td>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.dueDate) + '</td>';
    html += '<td>' + taoTheHinhAnhSach(sach) + '</td>';
    html += '<td>' + thoatKyTuHTML(sach.name) +
      '<br>Số lượng: ' + phieuMuon.quantity + '</td>';
    html += '<td>' + trangThaiMuon(phieuMuon) + '</td>';
    html += taoNutThaoTac("borrows", phieuMuon.id);
    html += '</tr>';
  }
  // Nếu không có phiếu mượn.
  if (html === "") {
    html = '<tr><td colspan="9" class="empty">Chưa có phiếu mượn</td></tr>';
  }
  // Hiển thị danh sách phiếu mượn.
  document.getElementById("borrowList").innerHTML = html;
}
function tinhTienPhatChuaThanhToan(phieuMuon) {
  // Lấy số tiền phạt đã thanh toán.
  let tienPhatDaThanhToan = 0;
  if (phieuMuon.finePaidAmount) {
    tienPhatDaThanhToan = Number(phieuMuon.finePaidAmount);
  }
  // Tính tổng tiền phạt của phiếu mượn.
  let tienPhat = tinhTienPhatQuaHan(phieuMuon).fine;
  // Kiểm tra số tiền đã thanh toán có hợp lệ không.
  if (
    isNaN(tienPhatDaThanhToan) ||
    tienPhatDaThanhToan < 0 ||
    !isFinite(tienPhatDaThanhToan)
  ){
    return tienPhat;
  }
  // Tính số tiền còn phải thanh toán.
  let tienConLai = tienPhat - tienPhatDaThanhToan;
  // Nếu kết quả âm thì đưa về 0.
  if (tienConLai < 0) {
    tienConLai = 0;
  }
  return tienConLai;
}
function hienThiPhieuTra() {
  let html = "";
  // Duyệt danh sách phiếu mượn.
  for (let i = 0; i < coSoDuLieu.borrows.length; i++) {
    let phieuMuon = coSoDuLieu.borrows[i];
    let docGia = {};
    let sach = {};
    // Tìm thông tin độc giả.
    for (let j = 0; j < coSoDuLieu.readers.length; j++) {
      if (coSoDuLieu.readers[j].id === phieuMuon.readerId) {
        docGia = coSoDuLieu.readers[j];
        break;
      }
    }
    // Tìm thông tin sách.
    for (let j = 0; j < coSoDuLieu.books.length; j++) {
      if (coSoDuLieu.books[j].id === phieuMuon.bookId) {
        sach = coSoDuLieu.books[j];
        break;
      }
    }
    // Tính tiền phạt.
    let tienPhat = tinhTienPhatQuaHan(phieuMuon);
    let tienPhatChuaThanhToan = tinhTienPhatChuaThanhToan(phieuMuon);
    let chuTienPhat = tienPhat.days + " ngày / " +
      tienPhat.fine.toLocaleString("vi-VN") + " đồng";
    // Xác định trạng thái thanh toán.
    let trangThaiThanhToan = "";

    if (tienPhat.fine === 0) {
      trangThaiThanhToan = "Không có";
    }
    else if (
      phieuMuon.returned &&
      !Object.prototype.hasOwnProperty.call(phieuMuon, "finePaidAmount")
    ) {
      trangThaiThanhToan = "Không ghi nhận";
    }
    else if (tienPhatChuaThanhToan > 0) {
      trangThaiThanhToan = "Chưa thanh toán<br>Còn thiếu " +
        tienPhatChuaThanhToan.toLocaleString("vi-VN") + " đồng";
    }
    else {
      trangThaiThanhToan = "Đã thanh toán";
    }
    // Tạo nút thao tác dành cho quản trị viên.
    let nutThaoTac = "";
    if (laQuanTriVien()) {
      let noiDungNut = "";
      if (phieuMuon.returned) {
        noiDungNut = '<span style="color:#16a34a">Đã hoàn tất</span>';
      }
      else if (tienPhatChuaThanhToan > 0) {
        noiDungNut = '<button class="btn btn-blue btn-sm" onclick="xacNhanThanhToanTienPhat(\'' +
          phieuMuon.id + '\')">Xác nhận thu phạt</button>';
      }
      else {
        noiDungNut = '<button class="btn btn-green btn-sm" onclick="xacNhanTraSach(\'' +
          phieuMuon.id + '\')">Trả sách</button>';
      }
      nutThaoTac = '<td class="admin-only">' + noiDungNut + '</td>';
    }
    // Xác định ngày trả sách.
    let ngayTra = "Chưa trả";
    if (phieuMuon.returned) {
      ngayTra = thoatKyTuHTML(phieuMuon.returnDate);
    }
    // Tạo dòng thông tin phiếu trả.
    html += '<tr>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.id) + '</td>';
    html += '<td>' + thoatKyTuHTML(sach.id) + '</td>';
    html += '<td>' + taoTheHinhAnhSach(sach) + '</td>';
    html += '<td>' + thoatKyTuHTML(sach.name) + '</td>';
    html += '<td>' + thoatKyTuHTML(docGia.name) + '</td>';
    html += '<td>' + phieuMuon.quantity + '</td>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.borrowDate) + '</td>';
    html += '<td>' + thoatKyTuHTML(phieuMuon.dueDate) + '</td>';
    html += '<td>' + ngayTra + '</td>';
    html += '<td>' + trangThaiMuon(phieuMuon) + '</td>';
    html += '<td>' + chuTienPhat + '</td>';
    html += '<td>' + trangThaiThanhToan + '</td>';
    html += nutThaoTac;
    html += '</tr>';
  }
  // Kiểm tra danh sách có phiếu mượn hay không.
  if (html === "") {
    html = '<tr><td colspan="13" class="empty">Chưa có phiếu mượn</td></tr>';
  }
  // Hiển thị dữ liệu lên giao diện.
  document.getElementById("returnList").innerHTML = html;
}
function xacNhanThanhToanTienPhat(ma) {
  // Kiểm tra quyền quản trị viên.
  if (!laQuanTriVien()) {
    hienThongBao("Cần đăng nhập quyền Quản trị.");
    return;
  }
  let phieuMuon = null;
  // Tìm phiếu mượn theo mã.
  for (let i = 0; i < coSoDuLieu.borrows.length; i++) {
    if (coSoDuLieu.borrows[i].id === ma) {
      phieuMuon = coSoDuLieu.borrows[i];
      break;
    }
  }
  // Kiểm tra phiếu mượn có tồn tại và đã trả sách chưa.
  if (phieuMuon === null) {
    return;
  }
  if (phieuMuon.returned) {
    return;
  }
  // Tính số tiền phạt còn phải thanh toán.
  let tienPhatChuaThanhToan = tinhTienPhatChuaThanhToan(phieuMuon);
  if (tienPhatChuaThanhToan <= 0) {
    hienThongBao("Không có tiền phạt cần thanh toán.");
    return;
  }
  // Yêu cầu xác nhận thanh toán.
  let xacNhan = confirm(
    "Xác nhận đã thu tiền phạt " +
    tienPhatChuaThanhToan.toLocaleString("vi-VN") +
    " đồng."
  );
  if (xacNhan === false) {
    return;
  }
  // Ghi nhận số tiền phạt đã thanh toán.
  phieuMuon.finePaidAmount = tinhTienPhatQuaHan(phieuMuon).fine;
  // Lưu dữ liệu.
  luuDuLieu();
  // Cập nhật giao diện.
  hienThiTatCa();
  // Thông báo kết quả.
  hienThongBao("Đã ghi nhận thanh toán tiền phạt.");
}
function xacNhanTraSach(ma) {
  // Kiểm tra quyền quản trị viên.
  if (!laQuanTriVien()) {
    hienThongBao("Cần đăng nhập quyền Quản trị.");
    return;
  }
  let phieuMuon = null;
  // Tìm phiếu mượn theo mã.
  for (let i = 0; i < coSoDuLieu.borrows.length; i++) {
    if (coSoDuLieu.borrows[i].id === ma) {
      phieuMuon = coSoDuLieu.borrows[i];
      break;
    }
  }
  // Kiểm tra phiếu mượn có tồn tại không.
  if (phieuMuon === null) {
    return;
  }
  // Kiểm tra sách đã được trả chưa.
  if (phieuMuon.returned) {
    return;
  }
  // Kiểm tra tiền phạt còn phải thanh toán.
  let tienPhatChuaThanhToan = tinhTienPhatChuaThanhToan(phieuMuon);
  if (tienPhatChuaThanhToan > 0) {
    hienThongBao("Cần thanh toán hết tiền phạt trước khi trả sách.");
    return;
  }
  // Lấy ngày hiện tại.
  let ngay = layNgayHienTai();
  // Kiểm tra ngày trả có hợp lệ không.
  if (ngay < phieuMuon.borrowDate) {
    hienThongBao("Ngày trả không hợp lệ.");
    return;
  }
  // Cập nhật trạng thái trả sách.
  phieuMuon.returned = true;
  phieuMuon.returnDate = ngay;
  // Lưu dữ liệu.
  luuDuLieu();
  // Cập nhật giao diện.
  hienThiTatCa();
  // Thông báo hoàn thành.
  hienThongBao("Đã trả sách.");
}
