// app.js: Điều phối khởi tạo và làm mới giao diện.
function hienThiTatCa() {
  hienThiDangNhap();
  hienThiTongQuan();
  hienThiTheLoai();
  hienThiNhaXuatBan();
  hienThiDocGia();
  hienThiSach();
  hienThiPhieuMuon();
  hienThiPhieuTra();
}

document.addEventListener("DOMContentLoaded", async () => {
  await khoiDongDuLieu();
  hienThiTatCa();
});
 
