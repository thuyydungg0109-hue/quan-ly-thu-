// navigation.js: điều hướng và xác thực người dùng.
/*
FILE: navigation.js
CHỨC NĂNG: ĐIỀU HƯỚNG VÀ QUẢN LÝ TÀI KHOẢN
CÁC CÔNG VIỆC CHÍNH:
1. Chuyển trang và chuyển tab quản lý sách.
2. Mở biểu mẫu thêm sách.
3. Xử lý đăng nhập, đăng ký và đăng xuất.
4. Hiển thị thông tin và phân quyền người dùng.
5. Ẩn hoặc hiện chức năng quản trị.
6. Lưu dữ liệu và cập nhật giao diện.
*/
// Điều hướng trang và tab quản lý sách.
function moTrang(trang) {
  document.querySelectorAll(".page").forEach(muc => muc.classList.remove("active"));
  document.querySelectorAll(".menu").forEach(muc => muc.classList.remove("active"));
  document.getElementById(trang).classList.add("active");
  document.querySelector('[data-page="' + trang + '"]').classList.add("active");
  document.getElementById("pageTitle").textContent = TIEU_DE_TRANG[trang];
  hienThiTatCa();
}
document.querySelectorAll(".menu").forEach(mucMenu => {
  mucMenu.addEventListener("click", () => moTrang(mucMenu.dataset.page));
});
function moTrangQuanLy(trang, maTab, nutThaoTac) {
  moTrang(trang);
  if (maTab) moTabSach(maTab);
  if (nutThaoTac === "add") moHopThoai("books");
}

function moTabSach(maTab) {
  document.querySelectorAll(".book-tab, .book-tab-panel")
    .forEach(muc => muc.classList.remove("active"));
  document.querySelector('[data-book-tab="' + maTab + '"]').classList.add("active");
  document.getElementById(maTab).classList.add("active");
}

document.querySelectorAll(".book-tab").forEach(the => {
  the.addEventListener("click", () => moTabSach(the.dataset.bookTab));
});
// Đăng nhập, đăng ký và phân quyền nút quản trị.
function hienThiDangNhap() {
  const thongTinNguoiDung = document.getElementById("sidebarUserInfo");
  const nhanVaiTro = document.getElementById("topbarRoleBadge");
  const cacNutTaiKhoan = document.getElementById("authActions");
  const cacNutJSON = document.getElementById("jsonActions");
  const nguoiDung = trangThaiUngDung.nguoiDungHienTai;
  const nutDangXuat = '<button class="btn btn-red" onclick="dangXuat()">🚪 Đăng xuất</button>';

  if (laQuanTriVien()) {
    let html = "👤 <strong>";
    html += thoatKyTuHTML(nguoiDung.fullName);
    html += "</strong><br><small>Quyền: Quản trị viên</small>";
    thongTinNguoiDung.innerHTML = html;
    nhanVaiTro.textContent = "Chế độ: Quản trị viên";
    nhanVaiTro.className = "role-badge admin";
    cacNutTaiKhoan.innerHTML = nutDangXuat;
    cacNutJSON.style.display = "flex";
  } else if (nguoiDung) {
    thongTinNguoiDung.innerHTML = "👤 <strong>" + thoatKyTuHTML(nguoiDung.fullName) +
      "</strong><br><small>Quyền: Người dùng (chỉ xem)</small>";
    nhanVaiTro.textContent = "Chế độ: Chỉ xem";
    nhanVaiTro.className = "role-badge";
    cacNutTaiKhoan.innerHTML = nutDangXuat;
    cacNutJSON.style.display = "none";
  } else {
    thongTinNguoiDung.innerHTML = "🌐 <strong>Người dùng vãng lai</strong><br><small>Chỉ xem và tra cứu</small>";
    nhanVaiTro.textContent = "Chế độ: Chỉ xem";
    nhanVaiTro.className = "role-badge";
    let html = '<button class="btn btn-blue" onclick="moHopThoaiDangNhap(\'login\')">Đăng nhập</button>';
    html += '<button class="btn btn-outline" onclick="moHopThoaiDangNhap(\'register\')">Đăng ký</button>';
    cacNutTaiKhoan.innerHTML = html;
    cacNutJSON.style.display = "none";
  }
  document.querySelectorAll(".admin-only").forEach(muc => {
    muc.style.display = laQuanTriVien() ? "" : "none";
  });
}
function moHopThoaiDangNhap(cheDo) {
  trangThaiUngDung.cheDoXacThuc = cheDo;
  document.getElementById("authForm").reset();
  if (cheDo === "register") {
    document.getElementById("authFullNameGroup").style.display = "grid";
    document.getElementById("authModalTitle").textContent = "Đăng ký tài khoản";
    document.getElementById("authSubmitBtn").textContent = "Đăng ký";
  } else {
    document.getElementById("authFullNameGroup").style.display = "none";
    document.getElementById("authModalTitle").textContent = "Đăng nhập hệ thống";
    document.getElementById("authSubmitBtn").textContent = "Đăng nhập";
  }
  document.getElementById("authModal").classList.add("show");
}
function dongHopThoaiDangNhap() {
  document.getElementById("authModal").classList.remove("show");
}
function chuyenCheDoDangNhap(cheDo) {
  moHopThoaiDangNhap(cheDo);
}
async function dangXuat() {
  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  } catch (loi) { console.error(loi); }
  trangThaiUngDung.nguoiDungHienTai = null;
  hienThiTatCa();
}
document.getElementById("authForm").addEventListener("submit", async suKien => {
  suKien.preventDefault();
  if (!duLieuDaSanSang) return hienThongBao("Chưa kết nối được máy chủ. Hãy tải lại trang.");
  const cheDo = trangThaiUngDung.cheDoXacThuc;
  const tenDangNhap = document.getElementById("authUsername").value.trim();
  const matKhau = document.getElementById("authPassword").value;
  const hoTen = document.getElementById("authFullName").value.trim();
  try {
    const phanHoi = await fetch(cheDo === "register" ? "/api/auth/register" : "/api/auth/login", {
      method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: tenDangNhap, password: matKhau, fullName: hoTen })
    });
    const ketQua = await phanHoi.json().catch(() => ({}));
    if (!phanHoi.ok) return hienThongBao(ketQua.message || "Không thể xác thực tài khoản.");
    trangThaiUngDung.nguoiDungHienTai = ketQua.user;
    dongHopThoaiDangNhap();
    hienThiTatCa();
    hienThongBao(cheDo === "register" ? "Đăng ký thành công. Tài khoản mới chỉ có quyền xem." : "Đăng nhập thành công.");
  } catch (loi) {
    console.error(loi);
    hienThongBao("Không kết nối được máy chủ. Hãy thử lại.");
  }
});
