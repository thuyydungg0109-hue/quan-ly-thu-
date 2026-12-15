# Hệ thống quản lý thư viện – Node.js + Express + JSON

## 1. Cấu trúc thư mục

```text
library_server_project/
├── data/db.json              # Một file dữ liệu chung trên server
├── public/
│   ├── index.html
│   ├── style.css
│   └── js/                   # Các file JavaScript của giao diện
├── server.js
├── package.json
└── .env.example
```

## 2. Chạy trên localhost (Windows)

1. Cài Node.js phiên bản 18 trở lên.
2. Giải nén thư mục dự án.
3. Mở PowerShell tại thư mục `library_server_project`.
4. Chạy `npm install` để cài thư viện.
5. Chạy `npm start`.
6. Mở `http://localhost:3000` trên trình duyệt.

Không mở trực tiếp file `index.html`; hãy truy cập qua localhost để các API hoạt động.

## 3. Cách lưu dữ liệu

- Dữ liệu nghiệp vụ được lưu trong `data/db.json`.
- Frontend đọc dữ liệu qua `GET /api/data`.
- Khi quản trị viên thêm/sửa/xóa, frontend gửi `PUT /api/data`; Express ghi dữ liệu vào JSON trên server.
- Các trình duyệt truy cập cùng server sẽ dùng chung dữ liệu.
- Mật khẩu và salt không được gửi xuống trình duyệt.
- Chỉ phiên có role `admin` mới được ghi dữ liệu. Đăng ký mới luôn có role `user`.

## 4. Đưa lên Internet

Dùng dịch vụ hosting hỗ trợ chạy ứng dụng Node.js và có ổ đĩa lưu trữ bền vững (persistent disk). Không dùng static hosting vì website cần chạy `server.js`.

Cấu hình biến môi trường trên hosting:

```text
NODE_ENV=production
SESSION_SECRET=<chuỗi ngẫu nhiên dài và riêng tư>
DATA_DIR=/var/data
```

Gắn Persistent Disk tại đúng mount path `/var/data`. Khi ổ đĩa còn trống ở lần chạy đầu, server tự sao chép dữ liệu mẫu từ `data/db.json` vào `/var/data/db.json`. Các lần chạy sau sẽ tiếp tục dùng file trên ổ đĩa bền vững.

Lệnh cài đặt: `npm install`. Lệnh chạy: `npm start`. Bật HTTPS. Đảm bảo `data/db.json` nằm trên ổ đĩa bền vững và sao lưu định kỳ. Nếu hosting dùng filesystem tạm thời, dữ liệu có thể mất khi redeploy/restart.

## 5. Tài khoản quản trị

File `data/db.json` giữ nguyên tài khoản admin và hash mật khẩu từ dự án gốc. Mật khẩu không được ghi trong tài liệu và không thể suy ra từ hash. Hãy dùng mật khẩu admin mà bạn đã được cấp. Nếu không còn mật khẩu, cần đặt lại hash mới cho tài khoản admin trước khi công khai website.

## 6. Lưu ý

- Đây là một file JSON dùng chung cho website trên cùng một server.
- Bản này phù hợp đồ án/quy mô nhỏ; nhiều người ghi đồng thời có thể ghi đè thay đổi của nhau. Hệ thống nhiều người dùng đồng thời nên dùng cơ sở dữ liệu chuyên dụng.
- Sao lưu `data/db.json` trước khi cập nhật dự án.
- Thư mục ảnh bìa `images/` không có trong các tệp được gửi. Nếu bạn có thư mục ảnh ở dự án gốc, chép vào `public/images/` để ảnh bìa hiển thị đầy đủ.
