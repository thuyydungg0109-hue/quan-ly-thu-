/*
FILE: forms.js
CHỨC NĂNG: TẠO BIỂU MẪU VÀ XỬ LÝ THÊM, SỬA, XÓA DỮ LIỆU
CÁC CÔNG VIỆC CHÍNH:
1. Tạo các ô nhập liệu và danh sách lựa chọn.
2. Tự động tạo mã cho thể loại, sách, khoa, ngành và phiếu mượn.
3. Tạo biểu mẫu thêm và chỉnh sửa thông tin.
4. Quản lý biểu mẫu thể loại, nhà xuất bản, khoa và ngành.
5. Quản lý biểu mẫu sách và hình ảnh sách.
6. Tạo biểu mẫu độc giả mới khi lập phiếu mượn.
7. Tìm kiếm và lựa chọn sách, độc giả trong phiếu mượn.
8. Kiểm tra dữ liệu, mã trùng, ngày mượn và số lượng sách.
9. Xử lý thêm mới và cập nhật dữ liệu.
10. Xử lý xóa dữ liệu và kiểm tra điều kiện trước khi xóa.
11. Lưu dữ liệu và cập nhật giao diện sau thao tác.
*/
// Các hàm tạo ô nhập/lựa chọn, dùng chung cho form thêm và sửa.
function taoTuyChon(danhSach, maDuocChon) {
  let html = "";
  danhSach.forEach(muc => {
    const thuocTinhChon = (() => {
      if (muc.id === maDuocChon) return " selected";
      return "";
    })();
    html += '<option value="' + thoatKyTuHTML(muc.id) + '"' +
      thuocTinhChon + '>' + thoatKyTuHTML(muc.name) + '</option>';
  });
  return html;
}

function taoTruongNhap(ten, nhan, giaTri, chiDoc, kieu) {
  const thuocTinhNhap = (() => {
    if (chiDoc) return " readonly";
    return " required";
  })();
  return '<label>' + nhan + '<input name="' + ten + '" type="' + (kieu || "text") +
    '" value="' + thoatKyTuHTML(giaTri || "") + '"' +
    thuocTinhNhap + '></label>';
}

function taoTruongChon(ten, nhan, cacLuaChon) {
  return '<label>' + nhan + '<select name="' + ten + '">' + cacLuaChon + '</select></label>';
}

function taoTruongMa(muc, danhSach, tienTo, nhan) {
  const maHienThi = (() => {
    if (muc) return muc.id;
    return tienTo + (danhSach.length + 1);
  })();
  return taoTruongNhap("id", nhan, maHienThi, muc);
}

function taoMaTiepTheo(danhSach, tienTo) {
  const soThuTuTiepTheo = Array.from(
    { length: danhSach.length + 1 },
    (giaTri, viTri) => viTri + 1
  ).find(soThuTu =>
    !danhSach.some(muc =>
      muc.id === tienTo + String(soThuTu).padStart(2, "0")
    )
  );
  return tienTo + String(soThuTuTiepTheo).padStart(2, "0");
}

function taoTruongTheLoai(muc) {
  let html = taoTruongMa(muc, coSoDuLieu.categories, "TL", "Mã thể loại");
  html += taoTruongNhap("name", "Tên thể loại", muc && muc.name);
  return html;
}

function taoTruongNhaXuatBan(muc) {
  let html = taoTruongMa(muc, coSoDuLieu.publishers, "NXB", "Mã NXB");
  html += taoTruongNhap("name", "Tên nhà xuất bản", muc && muc.name);
  html += taoTruongNhap("address", "Địa chỉ", muc && muc.address);
  html += taoTruongNhap("phone", "Số điện thoại", muc && muc.phone);
  return html;
}

function taoTruongKhoa(muc) {
  let html = taoTruongMa(muc, coSoDuLieu.faculties, "K", "Mã khoa");
  html += taoTruongNhap("name", "Tên khoa", muc && muc.name);
  return html;
}

function taoTruongNganh(muc) {
  let html = taoTruongMa(muc, coSoDuLieu.majors, "NG", "Mã ngành");
  html += taoTruongNhap("name", "Tên ngành", muc && muc.name);
  html += taoTruongChon(
    "facultyId",
    "Thuộc khoa",
    taoTuyChon(coSoDuLieu.faculties, muc && muc.facultyId)
  );
  return html;
}

function taoTruongSach(muc) {
  let html = '<label>Hình ảnh bìa sách' +
    '<input name="imageFile" type="file" accept="image/*"></label>';
  if (muc && muc.image) {
    html += '<label>Hoặc đường dẫn ảnh<input name="image" type="text" value="' +
      thoatKyTuHTML(muc.image) + '" placeholder="https://example.com/bia-sach.jpg"></label>';
  } else {
    html += '<input name="image" type="hidden" value="images/book-placeholder.svg">';
  }
  const soLuong = (() => {
    if (muc) return muc.quantity;
    return 5;
  })();

  const tuyChonTheLoai = taoTuyChon(coSoDuLieu.categories, muc && muc.categoryId) +
    '<option value="__add_new_category__">Thêm thể loại mới</option>';
  const tuyChonNhaXuatBan = taoTuyChon(coSoDuLieu.publishers, muc && muc.publisherId) +
    '<option value="__add_new_publisher__">Thêm nhà xuất bản mới</option>';

  html += taoTruongMa(muc, coSoDuLieu.books, "S", "Mã sách") +
    taoTruongNhap("name", "Tên sách", muc && muc.name) +
    taoTruongNhap("author", "Tác giả", muc && muc.author) +
    taoTruongChon("categoryId", "Thể loại", tuyChonTheLoai) +
    '<div id="newCategoryFields" style="display:none">' +
      '<label>Tên thể loại mới<input name="newCategoryName" type="text"></label>' +
    '</div>' +
    taoTruongChon("publisherId", "Nhà xuất bản", tuyChonNhaXuatBan) +
    '<div id="newPublisherFields" style="display:none">' +
      '<label>Tên nhà xuất bản mới<input name="newPublisherName" type="text"></label>' +
      '<label>Địa chỉ<input name="newPublisherAddress" type="text"></label>' +
      '<label>Số điện thoại<input name="newPublisherPhone" type="text"></label>' +
    '</div>' +
    '<label>Số lượng<input name="quantity" type="number" min="1" value="' +
      soLuong + '" required></label>';
  return html;
}
function taoTruongDocGiaMoi() {
  let html = '<fieldset id="newReaderFields" class="new-reader-fields" style="display:none" disabled>';
  html += '<legend>Thông tin độc giả mới</legend>';
  html += taoTruongNhap("newReaderName", "Họ tên", "");
  html += taoTruongChon(
    "newReaderFacultyId",
    "Khoa",
    taoTuyChon(coSoDuLieu.faculties) + '<option value="__add_new__">Thêm khoa mới</option>'
  );
  html += '<div id="newReaderFacultyFields" style="display:none">' +
    '<label>Khoa mới<input name="newReaderFacultyName"></label></div>';
  html += taoTruongChon(
    "newReaderMajorId",
    "Ngành",
    taoTuyChon(coSoDuLieu.majors) + '<option value="__add_new__">Thêm ngành mới</option>'
  );
  html += '<div id="newReaderMajorFields" style="display:none">' +
    '<label>Ngành mới<input name="newReaderMajorName"></label></div>';
  html += taoTruongChon(
    "newReaderPosition",
    "Chức vụ",
    "<option>Sinh Viên</option><option>Giảng Viên</option>"
  );
  html += taoTruongChon(
    "newReaderGender",
    "Giới tính",
    "<option>Nam</option><option>Nữ</option>"
  );
  html += '<label>Năm sinh<input name="newReaderBirthYear" type="number" value="2004"></label>';
  html += taoTruongNhap("newReaderPhone", "Số điện thoại", "");
  html += taoTruongNhap("newReaderEmail", "Email", "");
  html += taoTruongNhap("newReaderAddress", "Địa chỉ", "");
  html += taoTruongNhap("newReaderHometown", "Quê quán", "");
  html += '</fieldset>';
  return html;
}

function taoTruongPhieuMuon(muc) {
  const tuyChonDocGia = (() => {
    const cacTuyChon = taoTuyChon(coSoDuLieu.readers, muc && muc.readerId);
    if (!muc) return cacTuyChon + '<option value="new">Thêm độc giả mới</option>';
    return cacTuyChon;
  })();
  const tuyChonSach = taoTuyChon(coSoDuLieu.books.map(sach => ({
    id: sach.id,
    name: sach.id + " - " + sach.name
  })), muc && muc.bookId);
  const truongDocGiaMoi = (() => {
    if (!muc) return taoTruongDocGiaMoi();
    return "";
  })();
  const thongTinMuon = (() => {
    if (muc) {
      return {
        soLuong: muc.quantity,
        ngayMuon: muc.borrowDate,
        ngayHenTra: muc.dueDate
      };
    }
    return {
      soLuong: 1,
      ngayMuon: layNgayHienTai(),
      ngayHenTra: layNgayHienTai()
    };
  })();

  let html = taoTruongMa(muc, coSoDuLieu.borrows, "MM", "Mã mượn");
  html += taoTruongChon("readerId", "Độc giả", tuyChonDocGia);
  html += truongDocGiaMoi;
  html += '<label>Tìm sách theo mã hoặc tên<input id="borrowBookSearch" type="search" ' +
    'placeholder="Nhập mã hoặc tên sách"></label>';
  html += taoTruongChon("bookId", "Sách", tuyChonSach);
  html += '<label>Số lượng<input name="quantity" type="number" min="1" value="' +
    thongTinMuon.soLuong + '" required></label>';
  html += '<label>Ngày mượn<input name="borrowDate" type="date" value="' +
    thongTinMuon.ngayMuon + '" required></label>';
  html += '<label>Ngày hẹn trả<input name="dueDate" type="date" value="' +
    thongTinMuon.ngayHenTra + '" required></label>';
  return html;
}

const CAC_HAM_TAO_BIEU_MAU = {
  categories: taoTruongTheLoai,
  publishers: taoTruongNhaXuatBan,
  faculties: taoTruongKhoa,
  majors: taoTruongNganh,
  books: taoTruongSach,
  borrows: taoTruongPhieuMuon
};

function moHopThoai(loaiDuLieu, ma) {
  if (!laQuanTriVien()) return hienThongBao("Cần đăng nhập quyền Quản trị.");
  if (!CAC_HAM_TAO_BIEU_MAU[loaiDuLieu]) return hienThongBao("Loại dữ liệu không hợp lệ.");

  trangThaiUngDung.doiTuongDangSua = loaiDuLieu;
  trangThaiUngDung.maDangSua = ma || null;
  const muc = (() => {
    if (!ma) return null;
    return coSoDuLieu[loaiDuLieu].find(giaTri => giaTri.id === ma);
  })();
  document.getElementById("entityFormFields").innerHTML = CAC_HAM_TAO_BIEU_MAU[loaiDuLieu](muc);
  if (muc) {
    document.getElementById("entityModalTitle").textContent = "Cập nhật thông tin";
  } else {
    document.getElementById("entityModalTitle").textContent = "Thêm mới dữ liệu";
  }
  document.getElementById("entityModal").classList.add("show");

  const chonDocGia = document.querySelector('[name="readerId"]');
  const truongDocGia = document.getElementById("newReaderFields");
  if (chonDocGia && truongDocGia) {
    chonDocGia.onchange = () => {
      const dangThemDocGia = chonDocGia.value === "new";
      if (dangThemDocGia) {
        truongDocGia.style.display = "grid";
      } else {
        truongDocGia.style.display = "none";
      }
      truongDocGia.disabled = !dangThemDocGia;
    };

    const chonKhoa = truongDocGia.querySelector('[name="newReaderFacultyId"]');
    const chonNganh = truongDocGia.querySelector('[name="newReaderMajorId"]');
    const truongKhoaMoi = document.getElementById("newReaderFacultyFields");
    const truongNganhMoi = document.getElementById("newReaderMajorFields");
    const oNhapTenKhoaMoi = truongKhoaMoi &&
      truongKhoaMoi.querySelector('[name="newReaderFacultyName"]');
    const oNhapTenNganhMoi = truongNganhMoi &&
      truongNganhMoi.querySelector('[name="newReaderMajorName"]');
    if (chonKhoa && chonNganh && truongKhoaMoi && truongNganhMoi &&
        oNhapTenKhoaMoi && oNhapTenNganhMoi) {
      const capNhatTruongDocGiaMoi = () => {
        const dangThemKhoa = chonKhoa.value === "__add_new__";
        const dangThemNganh = chonNganh.value === "__add_new__";
        if (dangThemKhoa) {
          truongKhoaMoi.style.display = "grid";
        } else {
          truongKhoaMoi.style.display = "none";
        }
        if (dangThemNganh) {
          truongNganhMoi.style.display = "grid";
        } else {
          truongNganhMoi.style.display = "none";
        }
        oNhapTenKhoaMoi.required = dangThemKhoa;
        oNhapTenNganhMoi.required = dangThemNganh;
      };
      chonKhoa.addEventListener("change", capNhatTruongDocGiaMoi);
      chonNganh.addEventListener("change", capNhatTruongDocGiaMoi);
      capNhatTruongDocGiaMoi();
    }
  }

  const chonTheLoai = document.querySelector('[name="categoryId"]');
  const chonNhaXuatBan = document.querySelector('[name="publisherId"]');
  const truongTheLoaiMoi = document.getElementById("newCategoryFields");
  const truongNhaXuatBanMoi = document.getElementById("newPublisherFields");

  if (chonTheLoai && truongTheLoaiMoi) {
    chonTheLoai.addEventListener("change", () => {
      const dangThemTheLoai = chonTheLoai.value === "__add_new_category__";
      truongTheLoaiMoi.style.display = dangThemTheLoai ? "grid" : "none";
      const oTenTheLoai = truongTheLoaiMoi.querySelector('[name="newCategoryName"]');
      oTenTheLoai.required = dangThemTheLoai;
    });
  }

  if (chonNhaXuatBan && truongNhaXuatBanMoi) {
    chonNhaXuatBan.addEventListener("change", () => {
      const dangThemNhaXuatBan = chonNhaXuatBan.value === "__add_new_publisher__";
      truongNhaXuatBanMoi.style.display = dangThemNhaXuatBan ? "grid" : "none";
      truongNhaXuatBanMoi.querySelector('[name="newPublisherName"]').required =
        dangThemNhaXuatBan;
    });
  }

  const oTimSach = document.getElementById("borrowBookSearch");
  const chonSach = document.querySelector('[name="bookId"]');
  if (oTimSach && chonSach) {
    const tatCaTuyChonSach = Array.from(chonSach.options).map(tuyChon => ({
      value: tuyChon.value,
      label: tuyChon.textContent
    }));
    oTimSach.addEventListener("input", () => {
      const maSachDuocChon = chonSach.value;
      const tuKhoaTimKiem = oTimSach.value.trim().toLowerCase();
      const sachPhuHop = tatCaTuyChonSach.filter(tuyChon =>
        tuyChon.label.toLowerCase().includes(tuKhoaTimKiem)
      );
      chonSach.innerHTML = "";

      if (!sachPhuHop.length) {
        const tuyChonRong = document.createElement("option");
        tuyChonRong.value = "";
        tuyChonRong.textContent = "Không tìm thấy sách";
        tuyChonRong.disabled = true;
        tuyChonRong.selected = true;
        chonSach.appendChild(tuyChonRong);
        return;
      }

      sachPhuHop.forEach(sach => {
        const tuyChon = document.createElement("option");
        tuyChon.value = sach.value;
        tuyChon.textContent = sach.label;
        chonSach.appendChild(tuyChon);
      });
      if (sachPhuHop.some(sach => sach.value === maSachDuocChon)) {
        chonSach.value = maSachDuocChon;
      } else {
        chonSach.value = sachPhuHop[0].value;
      }
    });
  }
}

function dongHopThoai() {
  document.getElementById("entityModal").classList.remove("show");
}

// Tên hàm này được gọi trực tiếp từ các nút trong index.html.
function moHopThoaiDuLieu(loaiDuLieu, ma) {
  moHopThoai(loaiDuLieu, ma);
}

function dongHopThoaiDuLieu() {
  dongHopThoai();
}

function xoaDuLieu(loaiDuLieu, ma) {
  xoaMuc(loaiDuLieu, ma);
}

// Kiểm tra rồi mới tạo thể loại / NXB mới: lỗi ở một bên không để lại dữ liệu thừa ở bên kia.
function xuLyTheLoaiVaNhaXuatBanMoi(duLieu, ketQuaLuu) {
  const themTheLoai = duLieu.categoryId === "__add_new_category__";
  const themNhaXuatBan = duLieu.publisherId === "__add_new_publisher__";
  const tenTheLoai = (duLieu.newCategoryName || "").trim();
  const tenNhaXuatBan = (duLieu.newPublisherName || "").trim();

  if (themTheLoai) {
    if (!tenTheLoai) return "Nhập tên thể loại mới.";
    if (coSoDuLieu.categories.some(muc => muc.name.trim().toLowerCase() === tenTheLoai.toLowerCase())) {
      return "Tên thể loại đã tồn tại.";
    }
  } else if (!coSoDuLieu.categories.some(muc => muc.id === duLieu.categoryId)) {
    return "Thể loại không hợp lệ.";
  }
  if (themNhaXuatBan) {
    if (!tenNhaXuatBan) return "Nhập tên nhà xuất bản mới.";
    if (coSoDuLieu.publishers.some(muc => muc.name.trim().toLowerCase() === tenNhaXuatBan.toLowerCase())) {
      return "Tên nhà xuất bản đã tồn tại.";
    }
  } else if (!coSoDuLieu.publishers.some(muc => muc.id === duLieu.publisherId)) {
    return "Nhà xuất bản không hợp lệ.";
  }

  if (themTheLoai) {
    duLieu.categoryId = taoMaTiepTheo(coSoDuLieu.categories, "TL");
    coSoDuLieu.categories.push({ id: duLieu.categoryId, name: tenTheLoai });
    ketQuaLuu.tenTheLoaiMoiDaTao = tenTheLoai;
  }
  if (themNhaXuatBan) {
    duLieu.publisherId = taoMaTiepTheo(coSoDuLieu.publishers, "NXB");
    coSoDuLieu.publishers.push({
      id: duLieu.publisherId,
      name: tenNhaXuatBan,
      address: (duLieu.newPublisherAddress || "").trim(),
      phone: (duLieu.newPublisherPhone || "").trim()
    });
    ketQuaLuu.tenNhaXuatBanMoiDaTao = tenNhaXuatBan;
  }
  delete duLieu.newCategoryName;
  delete duLieu.newPublisherName;
  delete duLieu.newPublisherAddress;
  delete duLieu.newPublisherPhone;
  return "";
}

// Kiểm tra dữ liệu độc giả mới nhập trong form lập phiếu; CHƯA ghi gì vào cơ sở dữ liệu.
function taoDocGiaMoiTuForm(duLieu) {
  const ten = (duLieu.newReaderName || "").trim();
  let maKhoa = duLieu.newReaderFacultyId;
  let maNganh = duLieu.newReaderMajorId;
  let khoa = null;
  let nganh = null;
  if (!ten || !maKhoa || !maNganh) return { loi: "Nhập tên, khoa và ngành cho độc giả mới." };

  if (maKhoa === "__add_new__") {
    const tenKhoa = (duLieu.newReaderFacultyName || "").trim();
    if (!tenKhoa) return { loi: "Nhập tên khoa mới." };
    if (coSoDuLieu.faculties.some(muc => muc.name.trim().toLowerCase() === tenKhoa.toLowerCase())) {
      return { loi: "Tên khoa đã tồn tại." };
    }
    maKhoa = taoMaTiepTheo(coSoDuLieu.faculties, "KHOA");
    khoa = { id: maKhoa, name: tenKhoa };
  } else if (!coSoDuLieu.faculties.some(muc => muc.id === maKhoa)) {
    return { loi: "Khoa không hợp lệ." };
  }

  if (maNganh === "__add_new__") {
    const tenNganh = (duLieu.newReaderMajorName || "").trim();
    if (!tenNganh) return { loi: "Nhập tên ngành mới." };
    if (coSoDuLieu.majors.some(muc =>
      muc.facultyId === maKhoa && muc.name.trim().toLowerCase() === tenNganh.toLowerCase())) {
      return { loi: "Tên ngành đã tồn tại trong khoa này." };
    }
    maNganh = taoMaTiepTheo(coSoDuLieu.majors, "NG");
    nganh = { id: maNganh, name: tenNganh, facultyId: maKhoa };
  } else if (!coSoDuLieu.majors.some(muc => muc.id === maNganh)) {
    return { loi: "Ngành không hợp lệ." };
  }

  let maDocGia;
  do {
    maDocGia = "DG_" + Math.floor(100000 + Math.random() * 900000);
  } while (coSoDuLieu.readers.some(muc => muc.id === maDocGia)); // không để trùng mã

  return {
    khoa: khoa,
    nganh: nganh,
    docGia: {
      id: maDocGia,
      name: ten,
      facultyId: maKhoa,
      majorId: maNganh,
      position: duLieu.newReaderPosition,
      gender: duLieu.newReaderGender,
      birthYear: duLieu.newReaderBirthYear,
      address: (duLieu.newReaderAddress || "").trim(),
      phone: duLieu.newReaderPhone,
      email: duLieu.newReaderEmail,
      hometown: (duLieu.newReaderHometown || "").trim()
    }
  };
}

const MAU_MA_HOP_LE = /^[A-Za-z0-9_-]+$/;
const KICH_THUOC_ANH_TOI_DA = 500 * 1024; // localStorage chỉ khoảng 5 MB

// Lưu biểu mẫu: kiểm tra toàn bộ trước, chỉ ghi dữ liệu khi mọi điều kiện đều đạt.
document.getElementById("entityForm").addEventListener("submit", async suKien => {
  suKien.preventDefault();
  if (!laQuanTriVien()) return hienThongBao("Cần đăng nhập quyền Quản trị.");
  const loai = trangThaiUngDung.doiTuongDangSua;
  const maDangSua = trangThaiUngDung.maDangSua;
  if (!loai || !coSoDuLieu[loai]) return hienThongBao("Loại dữ liệu không hợp lệ.");

  const ketQuaLuu = { tenNganhMoiDaTao: "", tenTheLoaiMoiDaTao: "", tenNhaXuatBanMoiDaTao: "" };
  const duLieu = {};
  new FormData(suKien.target).forEach((giaTri, tuKhoa) => {
    duLieu[tuKhoa] = typeof giaTri === "string" ? giaTri.trim() : giaTri;
  });

  if (maDangSua) duLieu.id = maDangSua; // không cho đổi mã khi sửa
  if (!MAU_MA_HOP_LE.test(duLieu.id || "")) {
    return hienThongBao("Mã chỉ gồm chữ không dấu, số, gạch dưới và gạch ngang.");
  }
  if (!maDangSua && coSoDuLieu[loai].some(muc => muc.id.toLowerCase() === duLieu.id.toLowerCase())) {
    return hienThongBao("Mã đã tồn tại.");
  }
  if ("name" in duLieu && !duLieu.name) return hienThongBao("Tên không được để trống.");

  let docGiaMoi = null;

  if (loai === "books") {
    const tepHinhAnh = suKien.target.elements.imageFile.files[0];
    if (tepHinhAnh) {
      if (tepHinhAnh.size > KICH_THUOC_ANH_TOI_DA) return hienThongBao("Ảnh bìa tối đa 500 KB.");
      duLieu.image = await new Promise((hoanTat, baoLoi) => {
        const trinhDocTep = new FileReader();
        trinhDocTep.onload = () => hoanTat(trinhDocTep.result);
        trinhDocTep.onerror = () => baoLoi(trinhDocTep.error);
        trinhDocTep.readAsDataURL(tepHinhAnh);
      });
    }
    delete duLieu.imageFile;
    duLieu.quantity = Number(duLieu.quantity);
    if (!Number.isInteger(duLieu.quantity) || duLieu.quantity < 1) {
      return hienThongBao("Số lượng phải là số nguyên từ 1 trở lên.");
    }
    if (maDangSua) {
      const dangMuon = laySoLuongSachDangMuon(maDangSua);
      if (duLieu.quantity < dangMuon) {
        return hienThongBao("Tổng số không được nhỏ hơn số sách đang được mượn (" + dangMuon + ").");
      }
    }
    const loiXuLy = xuLyTheLoaiVaNhaXuatBanMoi(duLieu, ketQuaLuu);
    if (loiXuLy) return hienThongBao(loiXuLy);
  }

  if (loai === "borrows") {
    duLieu.quantity = Number(duLieu.quantity);
    if (!Number.isInteger(duLieu.quantity) || duLieu.quantity < 1) {
      return hienThongBao("Số lượng phải là số nguyên từ 1 trở lên.");
    }
    if (!duLieu.borrowDate || !duLieu.dueDate) return hienThongBao("Nhập ngày mượn và ngày hẹn trả.");
    if (duLieu.dueDate < duLieu.borrowDate) {
      return hienThongBao("Ngày hẹn trả không được trước ngày mượn.");
    }
    const sach = coSoDuLieu.books.find(muc => muc.id === duLieu.bookId);
    if (!sach) return hienThongBao("Hãy chọn sách hợp lệ.");
    const phieuCu = maDangSua ? coSoDuLieu.borrows.find(muc => muc.id === maDangSua) : null;
    if (!phieuCu || !phieuCu.returned) {
      // Phiếu chưa trả: số còn lại tính không kể chính phiếu này (đúng cả khi sửa phiếu).
      const conLai = Number(sach.quantity) - laySoLuongSachDangMuon(sach.id, maDangSua);
      if (duLieu.quantity > conLai) return hienThongBao("Sách trong kho không đủ.");
    }
    if (duLieu.readerId === "new") {
      if (maDangSua) return hienThongBao("Độc giả không hợp lệ.");
      docGiaMoi = taoDocGiaMoiTuForm(duLieu);
      if (docGiaMoi.loi) return hienThongBao(docGiaMoi.loi);
      duLieu.readerId = docGiaMoi.docGia.id;
    } else if (!coSoDuLieu.readers.some(muc => muc.id === duLieu.readerId)) {
      return hienThongBao("Độc giả không hợp lệ.");
    }
    Object.keys(duLieu).filter(khoa => khoa.indexOf("newReader") === 0)
      .forEach(khoa => delete duLieu[khoa]);
  }

  // ---- Mọi kiểm tra đã đạt: bắt đầu ghi dữ liệu ----
  if (maDangSua) {
    const viTri = coSoDuLieu[loai].findIndex(muc => muc.id === maDangSua);
    if (viTri < 0) return hienThongBao("Không tìm thấy mục cần sửa.");
    coSoDuLieu[loai][viTri] = Object.assign({}, coSoDuLieu[loai][viTri], duLieu);
  } else {
    if (loai === "borrows") {
      duLieu.returned = false;
      duLieu.returnDate = "";
      const nguoiDung = trangThaiUngDung.nguoiDungHienTai;
      duLieu.createdBy = (nguoiDung && nguoiDung.fullName) || "Quản trị viên";
      if (docGiaMoi) {
        if (docGiaMoi.khoa) coSoDuLieu.faculties.push(docGiaMoi.khoa);
        if (docGiaMoi.nganh) {
          coSoDuLieu.majors.push(docGiaMoi.nganh);
          ketQuaLuu.tenNganhMoiDaTao = docGiaMoi.nganh.name;
        }
        coSoDuLieu.readers.push(docGiaMoi.docGia);
      }
    }
    coSoDuLieu[loai].push(duLieu);
  }

  await luuDuLieu();
  dongHopThoai();
  hienThiTatCa();
  if (ketQuaLuu.tenTheLoaiMoiDaTao && ketQuaLuu.tenNhaXuatBanMoiDaTao) {
    hienThongBao(
      "Đã lưu thể loại mới: " + ketQuaLuu.tenTheLoaiMoiDaTao +
      "; nhà xuất bản mới: " + ketQuaLuu.tenNhaXuatBanMoiDaTao
    );
  } else if (ketQuaLuu.tenTheLoaiMoiDaTao) {
    hienThongBao("Đã lưu thể loại mới: " + ketQuaLuu.tenTheLoaiMoiDaTao);
  } else if (ketQuaLuu.tenNhaXuatBanMoiDaTao) {
    hienThongBao("Đã lưu nhà xuất bản mới: " + ketQuaLuu.tenNhaXuatBanMoiDaTao);
  } else if (ketQuaLuu.tenNganhMoiDaTao) {
    hienThongBao("Đã lưu ngành mới: " + ketQuaLuu.tenNganhMoiDaTao);
  } else if (maDangSua) {
    hienThongBao("Đã cập nhật.");
  } else {
    hienThongBao("Đã thêm mới.");
  }
});

// Trả về lý do không được xóa (chuỗi rỗng nếu xóa được) để không tạo dữ liệu mồ côi.
function kiemTraRangBuocXoa(loaiDuLieu, ma) {
  const db = coSoDuLieu;
  if (loaiDuLieu === "books") {
    if (laySoLuongSachDangMuon(ma) > 0) return "Sách đang được mượn, không thể xóa.";
    if (db.borrows.some(muc => muc.bookId === ma)) return "Sách đã có phiếu mượn, hãy xóa phiếu mượn trước.";
  }
  if (loaiDuLieu === "categories" && db.books.some(muc => muc.categoryId === ma)) {
    return "Thể loại đang được dùng cho sách, không thể xóa.";
  }
  if (loaiDuLieu === "publishers" && db.books.some(muc => muc.publisherId === ma)) {
    return "Nhà xuất bản đang được dùng cho sách, không thể xóa.";
  }
  if (loaiDuLieu === "readers" && db.borrows.some(muc => muc.readerId === ma)) {
    return "Độc giả đã có phiếu mượn, hãy xóa phiếu mượn trước.";
  }
  if (loaiDuLieu === "faculties" &&
      (db.readers.some(muc => muc.facultyId === ma) || db.majors.some(muc => muc.facultyId === ma))) {
    return "Khoa đang được sử dụng, không thể xóa.";
  }
  if (loaiDuLieu === "majors" && db.readers.some(muc => muc.majorId === ma)) {
    return "Ngành đang được sử dụng, không thể xóa.";
  }
  return "";
}

function xoaMuc(loaiDuLieu, ma) {
  if (!laQuanTriVien()) return;
  const lyDoChan = kiemTraRangBuocXoa(loaiDuLieu, ma);
  if (lyDoChan) return hienThongBao(lyDoChan);
  if (!confirm("Xác nhận xóa mục này.")) return;
  coSoDuLieu[loaiDuLieu] = coSoDuLieu[loaiDuLieu].filter(muc => muc.id !== ma);
  luuDuLieu();
  hienThiTatCa();
}
