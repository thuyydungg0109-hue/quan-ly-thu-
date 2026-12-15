const express = require('express');
const session = require('express-session');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_DATA_FILE = path.join(__dirname, 'data', 'db.json');
// On hosting, point DATA_DIR to a persistent volume (for example /var/data).
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const REQUIRED_ARRAYS = ['users', 'categories', 'publishers', 'faculties', 'majors', 'readers', 'books', 'borrows'];

if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  console.error('Thiếu SESSION_SECRET. Hãy cấu hình biến môi trường này trước khi chạy production.');
  process.exit(1);
}
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(48).toString('hex');

app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(express.json({ limit: '20mb' }));
app.use(session({
  name: 'library.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000
  }
}));

function readDatabase() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}
function validateDatabase(data) {
  return data && REQUIRED_ARRAYS.every(key => Array.isArray(data[key]));
}
let writeQueue = Promise.resolve();
function writeDatabase(data) {
  writeQueue = writeQueue.then(async () => {
    const tempFile = DATA_FILE + '.tmp';
    await fs.promises.writeFile(tempFile, JSON.stringify(data, null, 2) + '\n', 'utf8');
    await fs.promises.rename(tempFile, DATA_FILE);
  });
  return writeQueue;
}
function publicUser(user) {
  return { username: user.username, fullName: user.fullName, role: user.role };
}
function currentUser(req) {
  return req.session && req.session.user ? req.session.user : null;
}
function requireLogin(req, res, next) {
  if (!currentUser(req)) return res.status(401).json({ message: 'Bạn cần đăng nhập.' });
  next();
}
function requireAdmin(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ message: 'Bạn cần đăng nhập.' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Chỉ quản trị viên mới được phép thay đổi dữ liệu.' });
  next();
}
function hashPassword(password, salt) {
  return crypto.createHash('sha256').update(`${salt}:${password}`, 'utf8').digest('hex');
}
function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !/^[a-f0-9]+$/i.test(a) || !/^[a-f0-9]+$/i.test(b)) return false;
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
function makeSalt() { return crypto.randomBytes(16).toString('hex'); }
function validUsername(username) { return typeof username === 'string' && /^[a-zA-Z0-9_.-]{3,32}$/.test(username); }

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
// If the persistent volume is empty on first deploy, seed it from the bundled JSON.
if (!fs.existsSync(DATA_FILE)) {
  if (!fs.existsSync(DEFAULT_DATA_FILE)) throw new Error('Không tìm thấy tệp JSON dữ liệu mẫu.');
  if (path.resolve(DATA_FILE) === path.resolve(DEFAULT_DATA_FILE)) {
    throw new Error('Không tìm thấy data/db.json');
  }
  fs.copyFileSync(DEFAULT_DATA_FILE, DATA_FILE);
}
if (!validateDatabase(readDatabase())) throw new Error('Tệp JSON dữ liệu không đúng cấu trúc.');

app.get('/api/data', (req, res) => {
  try {
    const data = readDatabase();
    // Không gửi salt hoặc passwordHash xuống trình duyệt.
    res.json({ ...data, users: data.users.map(publicUser) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Không đọc được dữ liệu trên máy chủ.' });
  }
});

app.get('/api/auth/me', (req, res) => res.json({ user: currentUser(req) }));

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
    }
    const data = readDatabase();
    const user = data.users.find(item => String(item.username).toLowerCase() === username.trim().toLowerCase());
    if (!user || !user.salt || !user.passwordHash || !safeEqualHex(hashPassword(password, user.salt), user.passwordHash)) {
      return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }
    req.session.user = publicUser(user);
    req.session.save(error => error ? next(error) : res.json({ user: req.session.user }));
  } catch (error) { next(error); }
});

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { username, password, fullName } = req.body || {};
    if (!validUsername(username)) return res.status(400).json({ message: 'Tên đăng nhập phải dài 3–32 ký tự, chỉ gồm chữ, số, dấu chấm, gạch dưới hoặc gạch ngang.' });
    if (typeof password !== 'string' || password.length < 8 || password.length > 200) return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 8 ký tự.' });
    if (typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 100) return res.status(400).json({ message: 'Vui lòng nhập họ tên hợp lệ.' });
    const data = readDatabase();
    if (data.users.some(user => String(user.username).toLowerCase() === username.trim().toLowerCase())) {
      return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại.' });
    }
    const salt = makeSalt();
    const user = { username: username.trim(), fullName: fullName.trim(), role: 'user', salt, passwordHash: hashPassword(password, salt) };
    data.users.push(user);
    await writeDatabase(data);
    req.session.user = publicUser(user);
    req.session.save(error => error ? next(error) : res.status(201).json({ user: req.session.user }));
  } catch (error) { next(error); }
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('library.sid', { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' });
    res.json({ message: 'Đã đăng xuất.' });
  });
});

app.put('/api/data', requireAdmin, async (req, res, next) => {
  try {
    const incoming = req.body;
    if (!validateDatabase(incoming)) return res.status(400).json({ message: 'Dữ liệu gửi lên không đúng cấu trúc.' });
    const current = readDatabase();
    // Tài khoản và thông tin xác thực chỉ được quản lý phía server; không nhận users từ trình duyệt.
    const updated = {
      version: 1,
      users: current.users,
      categories: incoming.categories,
      publishers: incoming.publishers,
      faculties: incoming.faculties,
      majors: incoming.majors,
      readers: incoming.readers,
      books: incoming.books,
      borrows: incoming.borrows
    };
    await writeDatabase(updated);
    res.json({ success: true, message: 'Đã lưu dữ liệu lên máy chủ.' });
  } catch (error) { next(error); }
});

app.use(express.static(PUBLIC_DIR));
app.get('*', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: 'Máy chủ gặp lỗi khi xử lý yêu cầu.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Website quản lý thư viện đang chạy tại http://localhost:${PORT}`);
});
