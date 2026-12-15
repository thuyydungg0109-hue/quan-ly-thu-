
/*
 * FILE: data.js
 * CHỨC NĂNG: Quản lý dữ liệu của hệ thống thư viện.
 * 
 * Các chức năng chính:
 * 1. Khai báo tiêu đề trang và dữ liệu mẫu.
 * 2. Tạo dữ liệu mẫu ban đầu cho hệ thống.
 * 3. Đọc và lưu dữ liệu thông qua API của máy chủ Express.
 * 4. Quản lý trạng thái người dùng thông qua phiên đăng nhập phía máy chủ.
 * 5. Kiểm tra quyền quản trị viên.
 * 6. Tính số sách còn lại, số ngày quá hạn và tiền phạt.
 * 7. Hiển thị thông báo và bảo vệ nội dung HTML.
 */

// Tiêu đề của từng trang hiển thị trên giao diện.
const TIEU_DE_TRANG = {
  dashboard: "Màn Hình Quản Trị Hệ Thống",
  publishers: "Danh Sách Nhà Xuất Bản",
  faculties: "Danh Sách Khoa",
  majors: "Danh Sách Ngành Học",
  readers: "Danh Sách Độc Giả",
  books: "Danh Sách Sách",
  borrows: "Danh Sách Mượn Sách",
  returns: "Danh Sách Trả Sách"
};

// Dữ liệu ban đầu dùng khi khởi tạo hoặc khi chưa đọc được db.json.
// DỮ LIỆU MẪU BAN ĐẦU
const DU_LIEU_MAC_DINH = {
  // Dữ liệu tài khoản
  users: [
    {
      username: "admin",
      fullName: "Quản trị viên Hệ thống",
      role: "admin",
      salt: "67e6b16032cf5679d78794398db1aae8",
      passwordHash: "7ad623fb80f98d98d636eae813a2355ae2c12ff51fb7e559c33180c78e034314"
    }
  ],
  // Dữ liệu thể loại sách
  categories: [
    {
      id: "TLoai1",
      name: "Chính trị – pháp luật"
    },
    {
      id: "TLoai2",
      name: "Giáo trình"
    },
    {
      id: "TLoai3",
      name: "Khoa học công nghệ – Kinh tế"
    },
    {
      id: "TLoai4",
      name: "Sách thiếu nhi"
    },
    {
      id: "TLoai5",
      name: "Truyện, tiểu thuyết"
    },
    {
      id: "TLoai6",
      name: "Văn hóa xã hội – Lịch sử"
    }
  ],
  // Dữ liệu nhà xuất bản
  publishers: [
    {
      id: "NXB01",
      name: "Nhà xuất bản Hội Nhà văn",
      address: "65 Nguyễn Du, Hà Nội",
      phone: "02438222135"
    },
    {
      id: "NXB02",
      name: "Nhà xuất bản Giáo dục Việt Nam",
      address: "81 Trần Hưng Đạo, Hà Nội",
      phone: "02438220801"
    },
    {
      id: "NXB03",
      name: "Nhà xuất bản Trẻ",
      address: "161B Lý Chính Thắng, TP.HCM",
      phone: "02839316289"
    }
  ],
  // Dữ liệu khoa
  faculties: [
    {
      id: "KHOA01",
      name: "Khoa Công nghệ thông tin"
    },
    {
      id: "KHOA02",
      name: "Khoa Khoa học Xã hội"
    },
    {
      id: "KHOA03",
      name: "Khoa Kinh tế - Quản trị"
    },
    {
      id: "KHOA04",
      name: "Khoa Sư Phạm"
    }
  ],
  // Dữ liệu ngành học
  majors: [
    {
      id: "NG01",
      name: "Khoa học máy tính",
      facultyId: "KHOA01"
    },
    {
      id: "NG02",
      name: "Hệ thống thông tin",
      facultyId: "KHOA01"
    },
    {
      id: "NG03",
      name: "Xã hội học",
      facultyId: "KHOA02"
    },
    {
      id: "NG04",
      name: "Quản trị kinh doanh",
      facultyId: "KHOA03"
    }
  ],
  // Dữ liệu độc giả
  readers: [
    {
      id: "DG_786116",
      name: "Hà",
      facultyId: "KHOA02",
      majorId: "NG01",
      position: "Sinh Viên",
      gender: "Nữ",
      birthYear: "2003",
      address: "4221 Phố Mẫn Trúc Liễu, Hải Phòng",
      phone: "(84)(74)691-5061",
      email: "bach.binh@mau.org",
      hometown: "Hải Phòng"
    },
    {
      id: "DG_4502567",
      name: "Tuấn",
      facultyId: "KHOA01",
      majorId: "NG02",
      position: "Sinh Viên",
      gender: "Nam",
      birthYear: "2004",
      address: "1600 Phường Kim Lệ, Điện Biên",
      phone: "(0166)394-4855",
      email: "utong@chu.com",
      hometown: "Điện Biên"
    },
    {
      id: "DG_230851",
      name: "Anh",
      facultyId: "KHOA04",
      majorId: "NG01",
      position: "Giảng Viên",
      gender: "Nữ",
      birthYear: "1995",
      address: "9 Ấp Lai Lam, Ninh Thuận",
      phone: "84-351-010-1985",
      email: "adinh@gmail.com",
      hometown: "Ninh Thuận"
    }
  ],
  // Dữ liệu sách
  books: [
    {
      id: "S001",
      name: "BỘ SÁCH HẠT GIỐNG CHO TÂM HỒN",
      author: "Hùng",
      categoryId: "TLoai2",
      publisherId: "NXB01",
      quantity: 5,
      image: "images/BỘ SÁCH HẠT GIỐNG CHO TÂM HỒN.webp"
    },
    {
      id: "S002",
      name: "LÀM CHỦ TƯ DUY THAY ĐỔI VẬN MỆNH",
      author: "Hà Nguyễn",
      categoryId: "TLoai2",
      publisherId: "NXB01",
      quantity: 4,
      image: "images/LÀM CHỦ TƯ DUY THAY ĐỔI VẬN MỆNH.jpg"
    },
    {
      id: "S003",
      name: "HIẾN PHÁP & PHÁP LUẬT ĐẠI CƯƠNG",
      author: "Trần Minh",
      categoryId: "TLoai1",
      publisherId: "NXB02",
      quantity: 4,
      image: "images/HIẾN PHÁP & PHÁP LUẬT ĐẠI CƯƠNG.jpg"
    },
    {
      id: "S004",
      name: "LỊCH SỬ VĂN MINH THẾ GIỚI",
      author: "Lê Văn",
      categoryId: "TLoai6",
      publisherId: "NXB03",
      quantity: 3,
      image: "images/LỊCH SỬ VĂN MINH THẾ GIỚI.svg"
    },
    {
      id: "S005",
      name: "DẾ MÈN PHIÊU LƯU KÝ",
      author: "Tô Hoài",
      categoryId: "TLoai4",
      publisherId: "NXB03",
      quantity: 2,
      image: "images/DẾ MÈN PHIÊU LƯU KÝ.webp"
    },
    {
      id: "S006",
      name: "NHÀ GIẢ KIM",
      author: "Paulo Coelho",
      categoryId: "TLoai5",
      publisherId: "NXB01",
      quantity: 2,
      image: "images/NHÀ GIẢ KIM.png"
    }
  ],
  // Dữ liệu mượn sách
  borrows: [
    {
      id: "MM_4749",
      readerId: "DG_786116",
      createdBy: "Quản trị viên",
      bookId: "S001",
      quantity: 1,
      borrowDate: "2026-11-09",
      dueDate: "2026-12-06",
      returned: true,
      returnDate: "2026-12-01"
    },
    {
      id: "MM_3625",
      readerId: "DG_786116",
      createdBy: "Quản trị viên",
      bookId: "S001",
      quantity: 1,
      borrowDate: "2026-11-17",
      dueDate: "2026-12-01",
      returned: false,
      returnDate: ""
    },
    {
      id: "MM_3524",
      readerId: "DG_4502567",
      createdBy: "Quản trị viên",
      bookId: "S002",
      quantity: 1,
      borrowDate: "2026-12-02",
      dueDate: "2026-12-20",
      returned: false,
      returnDate: ""
    }
  ]
};
// HÀM CẬP NHẬT ẢNH SÁCH ĐÃ LƯU
function capNhatAnhSachDaLuu(danhSachSachDaLuu) {
  const danhSachSach = []; 
  for (const sachDaLuu of danhSachSachDaLuu) {
      // Tạo biến để lưu kết quả tìm kiếm.
      // Ban đầu chưa tìm thấy sách nên giá trị là null.
    const ketQuaTimSach = { sach: null };
    for (const sachMacDinh of DU_LIEU_MAC_DINH.books) {
      // Duyệt danh sách sách mẫu, so sánh mã sách mẫu với mã sách đã lưu.
      if (sachMacDinh.id === sachDaLuu.id) {
        ketQuaTimSach.sach = sachMacDinh;
        break;
      }
    }
    // Nếu không tìm thấy sách mẫu:
    if (!ketQuaTimSach.sach) {
      danhSachSach.push(sachDaLuu);
      continue;
    }
    const sachCapNhat = { ...sachDaLuu }; // Sao chép thông tin sách
    // Kiểm tra hình ảnh.
    if (!sachCapNhat.image || sachCapNhat.image.includes("book-placeholder")) {
      sachCapNhat.image = ketQuaTimSach.sach.image;
    }
    // Thêm sách vào danh sách mới.
    danhSachSach.push(sachCapNhat);
  }
  // Trả về kết quả.
  return danhSachSach;
}

// Dữ liệu đang dùng trong ứng dụng, khởi tạo từ dữ liệu mẫu.
const coSoDuLieu = {
  users: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.users)),
  categories: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.categories)),
  publishers: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.publishers)),
  faculties: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.faculties)),
  majors: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.majors)),
  readers: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.readers)),
  books: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.books)),
  borrows: JSON.parse(JSON.stringify(DU_LIEU_MAC_DINH.borrows))
};

// Thông tin người đang đăng nhập và trạng thái hoạt động của ứng dụng.
const trangThaiUngDung = {
  nguoiDungHienTai: null,
  doiTuongDangSua: null,
  maDangSua: null,
  cheDoXacThuc: "login"
};
const CAC_KHOA_DU_LIEU = [
  "users", "categories", "publishers", "faculties",
  "majors", "readers", "books", "borrows"
];
let duLieuDaSanSang = false;

// ===== Dữ liệu và phiên đăng nhập được quản lý bởi Express server =====
function chuyenSangHex(byteArray) {
  return Array.from(byteArray).map(b => b.toString(16).padStart(2, "0")).join("");
}

function apDungDuLieu(duLieu) {
  if (!CAC_KHOA_DU_LIEU.every(khoa => Array.isArray(duLieu[khoa]))) {
    throw new Error("Cấu trúc dữ liệu không hợp lệ.");
  }
  CAC_KHOA_DU_LIEU.forEach(khoa => { coSoDuLieu[khoa] = duLieu[khoa]; });
  coSoDuLieu.books = capNhatAnhSachDaLuu(coSoDuLieu.books);
}

async function khoiDongDuLieu() {
  try {
    const [phanHoiDuLieu, phanHoiPhien] = await Promise.all([
      fetch("/api/data", { cache: "no-store", credentials: "same-origin" }),
      fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
    ]);
    if (!phanHoiDuLieu.ok) throw new Error("Không thể tải dữ liệu từ máy chủ.");
    apDungDuLieu(await phanHoiDuLieu.json());
    if (phanHoiPhien.ok) {
      const ketQuaPhien = await phanHoiPhien.json();
      trangThaiUngDung.nguoiDungHienTai = ketQuaPhien.user || null;
    } else {
      trangThaiUngDung.nguoiDungHienTai = null;
    }
    duLieuDaSanSang = true;
  } catch (loi) {
    console.error(loi);
    duLieuDaSanSang = false;
    hienThongBao("Không kết nối được máy chủ. Hãy kiểm tra server.js và tải lại trang.");
  }
}

let hangDoiLuuDuLieu = Promise.resolve();
async function luuDuLieu() {
  const goiDuLieu = JSON.stringify(taoDuLieuJson());
  hangDoiLuuDuLieu = hangDoiLuuDuLieu.then(async () => {
    const phanHoi = await fetch("/api/data", {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: goiDuLieu
    });
    const ketQua = await phanHoi.json().catch(() => ({}));
    if (!phanHoi.ok) {
      hienThongBao(ketQua.message || "Không lưu được dữ liệu lên máy chủ.");
      return false;
    }
    return true;
  }).catch(loi => {
    console.error(loi);
    hienThongBao("Mất kết nối khi lưu dữ liệu lên máy chủ.");
    return false;
  });
  return hangDoiLuuDuLieu;
}

function taoDuLieuJson() {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    users: coSoDuLieu.users,
    categories: coSoDuLieu.categories,
    publishers: coSoDuLieu.publishers,
    faculties: coSoDuLieu.faculties,
    majors: coSoDuLieu.majors,
    readers: coSoDuLieu.readers,
    books: coSoDuLieu.books,
    borrows: coSoDuLieu.borrows
  };
}

// Lưu dữ liệu ra tệp .json; trình duyệt hỗ trợ thì cho phép chọn vị trí lưu.
async function luuDuLieuRaJSON() {
  if (!laQuanTriVien()) {
    hienThongBao("Cần đăng nhập quyền Quản trị.");
    return;
  }

  const daLuu = await luuDuLieu();
  if (!daLuu) return;
  const noiDung = JSON.stringify(taoDuLieuJson(), null, 2);
  const tenFile = "quan_ly_thu_vien_" + layNgayHienTai() + ".json";

  if ("showSaveFilePicker" in window) {
    try {
      const xuLyTep = await window.showSaveFilePicker({
        suggestedName: tenFile,
        types: [{
          description: "JSON",
          accept: { "application/json": [".json"] }
        }]
      });
      const tepGhi = await xuLyTep.createWritable();
      await tepGhi.write(noiDung);
      await tepGhi.close();
      hienThongBao("Đã lưu dữ liệu ra file JSON.");
      return;
    } catch (loi) {
      if (loi.name === "AbortError") return;
    }
  }

  const tep = new Blob([noiDung], { type: "application/json;charset=utf-8" });
  const duongDan = URL.createObjectURL(tep);
  const lienKet = document.createElement("a");
  lienKet.href = duongDan;
  lienKet.download = tenFile;
  document.body.appendChild(lienKet);
  lienKet.click();
  lienKet.remove();
  URL.revokeObjectURL(duongDan);
  hienThongBao("Đã tải file JSON.");
}

// Mở hộp thoại chọn file JSON để khôi phục dữ liệu.
function moChonFileJSON() {
  if (!laQuanTriVien()) {
    hienThongBao("Cần đăng nhập quyền Quản trị.");
    return;
  }
  document.getElementById("jsonFileInput").click();
}

// Đọc, kiểm tra và khôi phục dữ liệu từ file JSON.
async function nhapDuLieuTuJSON(suKien) {
  const tep = suKien.target.files && suKien.target.files[0];
  if (!tep) return;
  try {
    const duLieu = JSON.parse(await tep.text());
    const cacKhoaBatBuoc = ["categories", "publishers", "faculties", "majors", "readers", "books", "borrows"];
    if (!cacKhoaBatBuoc.every(khoa => Array.isArray(duLieu[khoa]))) {
      throw new Error("Sai cấu trúc dữ liệu JSON.");
    }
    cacKhoaBatBuoc.forEach(khoa => { coSoDuLieu[khoa] = duLieu[khoa]; });
    if (await luuDuLieu()) {
      hienThiTatCa();
      hienThongBao("Đã nhập dữ liệu và lưu lên máy chủ.");
    }
  } catch (loi) {
    console.error(loi);
    hienThongBao("File JSON không hợp lệ hoặc không thể lưu lên máy chủ.");
  } finally {
    suKien.target.value = "";
  }
}
// HÀM LOẠI BỎ KÝ TỰ HTML NGUY HIỂM
function thoatKyTuHTML(vanBan) {
  if (vanBan === null || vanBan === undefined) return "";
  return String(vanBan).replace(/[&<>"']/g, kyTu => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[kyTu]));
}
// HÀM LẤY NGÀY HIỆN TẠI
function layNgayHienTai() {
  const ngay = new Date(); // Lấy ngày và giờ hiện tại.
  return `${ngay.getFullYear()}-${String(ngay.getMonth() + 1).padStart(2, "0")}-${String(ngay.getDate()).padStart(2, "0")}`;
}
// HÀM HIỂN THỊ THÔNG BÁO
function hienThongBao(thongDiep) {
  const phanTu = document.getElementById("toast");
  phanTu.textContent = thongDiep;
  phanTu.classList.add("show");
  clearTimeout(hienThongBao._t);
  hienThongBao._t = setTimeout(() => phanTu.classList.remove("show"), 2600);
}
// HÀM KIỂM TRA QUYỀN QUẢN TRỊ VIÊN
function laQuanTriVien() {
  return trangThaiUngDung.nguoiDungHienTai &&
    trangThaiUngDung.nguoiDungHienTai.role === "admin";
}
// HÀM TÍNH SỐ LƯỢNG SÁCH ĐANG ĐƯỢC MƯỢN
function laySoLuongSachDangMuon(maSach, maPhieuBoQua) {
    let tongSoLuong = 0;
    for (const phieuMuon of coSoDuLieu.borrows) {
        if (maPhieuBoQua && phieuMuon.id === maPhieuBoQua) continue;
        if (phieuMuon.bookId === maSach && !phieuMuon.returned) {
            tongSoLuong += Number(phieuMuon.quantity || 1);
        }
    }
    return tongSoLuong;
}

function laySoLuongSachConLai(sach) {
  // Số còn lại = tổng số nhập - số đang được mượn
  return Number(sach.quantity) - laySoLuongSachDangMuon(sach.id);
}
// HÀM TÍNH TIỀN PHẠT KHI TRẢ SÁCH QUÁ HẠN
function tinhTienPhatQuaHan(phieuMuon) {
  // new Date: chuyển chuỗi ngày sang kiểu ngày để JavaScript tính khoảng cách.
  const ngayHenTra = new Date(phieuMuon.dueDate + "T00:00:00");
  const ngayKetThuc = (() => {
    if (phieuMuon.returned && phieuMuon.returnDate) {
      return new Date(phieuMuon.returnDate + "T00:00:00");
    }
    return new Date(layNgayHienTai() + "T00:00:00");
  })();
  // Làm tròn lên để quá hạn một phần ngày vẫn tính đủ một ngày.
  const soNgayTre = Math.ceil((ngayKetThuc - ngayHenTra) / 86400000);
  const ketQuaSoNgay = { giaTri: -Infinity };
  for (const giaTri of [0, soNgayTre]) {
    if (Number.isNaN(giaTri)) {
      ketQuaSoNgay.giaTri = NaN;
      break;
    }
    if (giaTri > ketQuaSoNgay.giaTri) {
      ketQuaSoNgay.giaTri = giaTri;
    }
  }
  return {
    days: ketQuaSoNgay.giaTri,
    fine: ketQuaSoNgay.giaTri * 5000
  };
}
