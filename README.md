# Sjim — Clone Marketplace Stock Akun Game

Website statis (HTML + CSS + JavaScript murni, tanpa framework / build tool) yang meniru tampilan
`agifxml.web.id` dan sudah di-rebrand sepenuhnya menjadi **Sjim** (`SJIM.WEB.ID`).

Semua transaksi diarahkan ke WhatsApp (dummy, tanpa backend). Data produk, banner, kategori,
grup, rental, dan japost ada di satu file: `js/data.js`.

---

## Cara Menjalankan

**Cara 1 — langsung buka file**
Klik dua kali `index.html` (browser modern: Chrome / Edge / Firefox). Karena memakai hash router
(`#/stock-akun`, `#/japost`, dst.), semua halaman berjalan tanpa server.

**Cara 2 — server statis lokal (disarankan)**

```powershell
cd D:\jb_sjim
python -m http.server 8080
# lalu buka http://localhost:8080
```

atau `npx serve .` / ekstensi Live Server VS Code.

**Cara 3 — server lokal + Admin Panel (Node.js, tanpa `npm install`)**

```powershell
cd D:\dokumen nafis\jb_sjim
# Catatan: Panel admin ada di folder tetangga D:\dokumen nafis\admin_jb_sjim
node server.js
# Situs publik : http://localhost:8080/
# Admin panel  : http://localhost:8080/admin_jb_sjim/
```

Jika port 8080 sudah dipakai: `$env:PORT=8123; node server.js`. Server hanya mendengarkan di
`127.0.0.1` (bisa diakses dari komputer sendiri) dan dipakai admin untuk menulis `js/data.js`
serta meng-upload gambar ke `assets/img/`. Detailnya di bagian **Admin Panel** di bawah.

> Font (Exo 2 & Baloo 2) diambil dari Google Fonts. Tanpa internet, situs tetap jalan dengan
> font fallback sistem; seluruh gambar, ikon, dan banner sudah tersimpan lokal di `assets/img/`.

---

## Daftar Halaman (Hash Route)

| Halaman | Route |
|---|---|
| Beranda | `#/` (`#/?page=2` jika lebih dari 1 halaman) |
| Stock Akun | `#/stock-akun` (`?game=Free%20Fire&page=2`) |
| Detail produk | `#/stock-akun/<slug>--<id>` |
| Kategori (per game) | `#/kategori/<category-id>` (`?tab=stock\|rental\|japost&page=2`) |
| Japost | `#/japost` |
| Rental | `#/rental` |
| Grup & Komunitas | `#/grup` |
| Bantuan & Live Chat | `#/bantuan` |
| 404 | route lain apa pun |

Halaman legal di footer (**Kebijakan Privasi**, **Syarat & Ketentuan**) diarahkan ke `#/bantuan`,
dan link WhatsApp di footer memakai nomor utama (`waNumber`).

---

## Struktur Folder

```
D:\jb_sjim
├─ index.html            # Kerangka statis: header, ticker, footer, bottom nav, search overlay, modal root
├─ server.js             # Server lokal Node.js: file statis + API simpan/upload untuk admin
├─ css\style.css         # Seluruh styling situs publik (responsif desktop → mobile)
├─ js\data.js            # SEMUA data dummy toko (diedit lewat Admin Panel atau manual)
├─ js\app.js             # Router hash + render semua halaman + interaksi (+ baca salinan browser admin)
├─ assets\img\
│   ├─ logo.png, favicon.png, group-icon.png, cs.webp, capsold.png
│   ├─ banner-1.jpg … banner-3.jpg          (1200×400)
│   ├─ icons\aman.gif, petir.gif, support.gif
│   ├─ categories\free-fire.webp, mobile-legends.webp, roblox.webp
│   └─ products\{idx}-{n}.webp              (186 gambar produk, 800×1000)
└─ README.md
```

---

## Fitur

- **Beranda**: slider banner otomatis (3 banner, jeda 4,5 detik, dot navigasi, pause saat hover/touch),
  trust strip, panel pilih game, grid *Stock Akun Pilihan Untukmu* (20 produk), panel Grup & Komunitas, CTA jual akun.
- **Stock Akun**: filter chip game (klik untuk pilih, klik lagi untuk reset), pencarian, pager
  (20 produk/halaman → 2 halaman), empty state bila filter tidak ada hasil.
- **Detail produk**: galeri + thumbnail, overlay `SOLD` untuk barang terjual, pill status
  `READY` (hijau) / `TERJUAL`, lightbox zoom (panah kiri/kanan, counter, Esc, klik backdrop),
  tombol **Pesan** → WhatsApp, tombol **Tawar** → modal *Ajukan Penawaran* (input angka,
  otomatis dibatasi maksimal sebesar harga final, preview penawaran, kirim ke WhatsApp),
  tombol terkunci bila terjual, grid *Stock Akun Serupa*.
- **Kategori**: tab Stock Akun / Rental / Japost per game dengan warna aktif berbeda, pager, empty state.
- **Japost**: pencarian + filter chip, empty state, banner promo 3 keunggulan + tombol posting ke WhatsApp.
- **Rental**: filter chip game + segmen status (Semua / Siap disewa / Booking), empty state.
- **Grup**: daftar 7 grup; link internal memakai navigasi hash, link eksternal buka tab baru.
- **Bantuan & Live Chat**: halaman chat layar penuh (footer, bottom nav, dan tombol melayang
  disembunyikan). Balasan asisten AI **berbasis aturan lokal** (tanpa API): salam, stock,
  harga, rental & booking, tawar, cara beli, kategori/game, japost/jual, grup, CS.
  Ada indikator *Sedang menjawab...*, quick reply, link internal di dalam jawaban, dan tombol
  **Chat Customer Service** ke WhatsApp.
- **Pencarian global** (ikon search di header): 12 hasil/halaman + pager, empty state + rekomendasi
  8 produk. Klik hasil menutup overlay. `Esc` atau tombol **Batal** untuk menutup.
- **Navigasi mobile**: bottom nav 5 menu, tinggi header+ticker dihitung otomatis via CSS variable `--topbar-h`.
- Mendukung `prefers-reduced-motion`.

---

## Mengubah Data (`js/data.js`)

### 1. Nomor WhatsApp (PENTING — masih placeholder)

Semua nomor saat ini memakai placeholder `6281234567890`. Ganti di bagian `config`:

```js
"waNumber": "628xxxxxxxxxx",        // tombol Pesan, Tawar, footer, dan link grup placeholder
"japostWaNumber": "628xxxxxxxxxx",  // tombol "Posting akun lewat Japost"
"csNumber": "628xxxxxxxxxx"         // tombol Chat Customer Service & Asisten AI
```

Format `628xxx` / `62xxx` tanpa `+` dan tanpa spasi. Template pesan WhatsApp (Pesan, Tawar,
posting Japost, CS) ada di fungsi `WA` di `js/app.js` (merek otomatis memakai `data.config.brandName`).

### 2. Produk

```js
{
  "idx": 40,
  "id": "produk-uuid-baru",
  "name": "NAMA PRODUK",
  "game": "Mobile Legends",          // dicocokkan dengan label kategori
  "price": 500000,                    // harga coret
  "discountPrice": 450000,            // harga final (jika sama dengan price → tanpa diskon)
  "rating": 5,
  "badge": "BEST SELLER",             // PELAJAR / BEST SELLER / LIMITED / HOT / MYTHIC (boleh kosong)
  "specs": ["Spesifikasi 1", "Spesifikasi 2"],
  "sold": false,                      // true → stempel SOLD + tombol terkunci
  "image": "assets/img/products/40-1.webp",
  "images": ["assets/img/products/40-2.webp"]   // opsional, gambar galeri tambahan
}
```

- Harga diformat otomatis (`Rp450.000`), persentase diskon dihitung otomatis.
- Slug URL mengikuti `name` + `id`; link lama tetap jalan selama `id` tidak berubah.
- Halaman detail: `/stock-akun/<slug>--<id>`.

### 3. Rental & Japost (saat ini kosong)

Array `rentals` dan `japosts` sengaja dibiarkan kosong seperti data situs aslinya, sehingga
halaman Rental, Japost, dan tab Kategori menampilkan *empty state*. Untuk menambah item:

```js
// rentals
{ "id": "r1", "name": "MLBB RENTAL", "game": "Mobile Legends", "price": 25000,
  "image": "assets/img/products/2-1.webp", "booking": false }   // booking:true → status Booking

// japosts
{ "id": "j1", "name": "FF JAPOST", "game": "Free Fire", "price": "Hubungi admin",
  "image": "assets/img/products/3-1.webp" }
```

Item dengan `game` yang sama dengan label kategori akan muncul di tab Rental/Japost kategori tersebut.

### 4. Banner, Kategori, Grup

```js
"banners": [{ "id": 1, "image": "assets/img/banner-1.jpg", "alt": "Banner Sjim 1" }, ...]
"categories": [{ "id": "category-mobile-legends", "label": "Mobile Legends",
                 "image": "assets/img/categories/mobile-legends.webp", "slug": "mobile-legends" }, ...]
"groups": [{ "id": "g1", "name": "NAMA GRUP", "image": "assets/img/group-icon.png",
             "url": "https://wa.me/628xxxxxxxxxx", "internal": false }, ...]
```

- `groups[].url` diawali `https://` → dibuka di tab baru.
- Untuk link internal, isi `"url": "#/stock-akun"`, `"internal": true`.
- Ganti gambar cukup timpa file di `assets/img/` dengan nama yang sama.

---

## Admin Panel (`admin_jb_sjim/`)

Tersedia panel admin untuk mengelola seluruh isi toko tanpa mengedit `js/data.js` manual.

```powershell
node server.js
# lalu buka: http://localhost:8080/admin_jb_sjim/
```

- **Password default: `sjim2026`** — ganti di `ADMIN_PASSWORD` (baris atas `admin_jb_sjim/admin.js`).
  Login hanya gerbang di sisi browser (situs statis tanpa backend) dan sesinya disimpan di
  `sessionStorage` (hilang saat tab ditutup), jadi jangan taruh data rahasia di repo publik.
- Tema admin mengikuti palet biru gelap situs (`admin_jb_sjim/admin.css`), responsif sampai layar HP
  (sidebar jadi drawer lewat tombol menu).

### Yang bisa dikelola

| Menu | Isi |
|---|---|
| Dashboard | Statistik produk (tersedia/terjual), estimasi nilai stock, jumlah banner/kategori/rental/japost/grup, checklist kondisi toko, pintasan menu |
| Produk | Tambah / edit / duplikat / hapus, cari + filter game & status (Tersedia/TERJUAL), pager, toggle **SOLD** langsung dari baris, harga + harga diskon, badge, spesifikasi per baris, cover + galeri (maks 8 gambar) |
| Banner | Tambah/edit/hapus banner slider beserta teks alt |
| Kategori Game | Tambah/edit/hapus kategori (label, ID, slug, ikon). Label harus sama dengan field `game` produk |
| Rental | Tambah/edit/hapus item rental, status "siap disewa" / "booking" |
| Japost | Tambah/edit/hapus item japost; kosongkan harga → otomatis tampil **Hubungi admin** |
| Grup | Tambah/edit/hapus grup/komunitas (link internal `#/...` atau eksternal `https://...`) |
| Pengaturan | Nama brand, domain ticker, nomor WhatsApp utama/Japost/CS (input `08xx`/`8xx` dinormalisasi ke `62xx`), produk per halaman, hasil per halaman pencarian, jumlah produk beranda, judul & deskripsi panel grup |
| Data & Backup | **Export data.js**, **Export JSON**, **Import File** (`.js` hasil export atau `.json`), **Muat Ulang dari js/data.js**, **Hapus Salinan Browser** |
| Pratinjau Situs | Iframe `index.html` + tombol Refresh / buka tab baru |
| GitHub | Koneksi repo + tombol publish (lihat mode di bawah) |

Tombol **Simpan** di kanan atas selalu aktif saat ada perubahan (pill *Belum disimpan*), dan
halaman memberi peringatan bila ditutup sebelum menyimpan. Validasi berjalan sebelum menulis:
nomor WA harus `62` + 8–13 digit, `perPage` 1–100, `searchPerPage` 1–60, `homeStockCount` 1–100, dst.

### 3 mode penyimpanan

Mode dideteksi otomatis dan ditampilkan di pojok kiri bawah sidebar:

1. **Server lokal** (paling praktis saat mengembangkan di komputer sendiri)
   Jalankan `node server.js` lalu buka admin dari `http://localhost:8080/admin_jb_sjim/`. Tombol
   **Simpan ke Server** meng-upload gambar ke `assets/img/...` dan menulis ulang `js/data.js`.
   Untuk live di GitHub Pages: `git add -A`, `git commit`, `git push` seperti biasa.
2. **GitHub — Publish Langsung** (dari hosting statis / GitHub Pages, tanpa server)
   Di menu **Pengaturan → GitHub** isi owner, repo, branch, dan **fine-grained Personal Access
   Token** dengan izin **Contents: Read and write** (repo default `Rexshin20/jb_jims`, branch
   `main`). Klik **Tes & Simpan Koneksi**; setelah terhubung, tombol kanan atas berubah menjadi
   **Publish ke GitHub** dan bisa dipakai dari menu mana pun. Satu kali publish membuat satu
   commit atomik berisi `js/data.js` + semua gambar baru (Git Data API: blob → tree → commit →
   update ref). Tunggu ±1 menit agar GitHub Pages ter-update, lalu buka situs dan `Ctrl+F5`.
   Token hanya disimpan di `localStorage` browser ini (`sjim_admin_gh`) dan dikirim langsung ke
   `api.github.com`; tombol **Putuskan GitHub** menghapusnya. Jika token tersimpan, mode GitHub
   diprioritaskan di atas server lokal.
3. **Browser lokal** (tanpa server, tanpa token — misalnya hosting statis atau buka via `file://`)
   Data disimpan ke `localStorage` (`sjim_data_override`); `js/app.js` membaca salinan itu lebih
   dulu sehingga situs publik di **browser yang sama** ikut berubah. Pengunjung lain tidak
   melihatnya dan gambar disimpan sebagai data URL (base64). Hapus lewat **Pengaturan → Hapus
   Salinan Browser**. Urutan sumber data saat admin dimuat: server → salinan browser → `js/data.js`.

Saat menyimpan, admin merapikan data: `idx` produk dinomori ulang `1..n`, `discountPrice`
dikembalikan ke `price` bila tidak lebih kecil, `images` = `[image, ...galeri]` tanpa duplikat,
`sold` jadi boolean, rental `booking: true` ditulis sebagai `status: "booking"`, nomor Japost/CS
kosong memakai nomor WA utama, dan `groupTitle` kosong menjadi `Gabung Grup <brandName>`.

### Upload gambar

Gambar dipilih dari galeri/file → diproses di browser (canvas: crop cover + resize + WebP) →
baru ditulis saat tombol Simpan/Publish ditekan. Nama file otomatis
`assets/img/<folder>/<prefix>-<timestamp>-<acak>.webp`.

| Jenis | Ukuran | Folder | Prefix |
|---|---|---|---|
| Produk | 800×1000 | `assets/img/products/` | `produk` |
| Banner | 1200×400 | `assets/img/banners/` | `banner` |
| Kategori | 512×512 | `assets/img/categories/` | `kategori` |
| Grup | 256×256 | `assets/img/groups/` | `grup` |
| Rental | 800×1000 | `assets/img/rentals/` | `rental` |
| Japost | 800×1000 | `assets/img/japosts/` | `japost` |

### API `server.js` (opsional, hanya untuk admin)

- `GET /api/health` → `{ ok: true, app: "sjim-admin", mode: "server" }`
- `GET /api/data` → membaca `js/data.js`; `POST /api/data { data }` → menulis ulang `js/data.js`
- `POST /api/upload { files: [{ path, base64 }] }` → menulis gambar ke `assets/img/...`
- Semua endpoint kecuali `/api/health` wajib header `X-Sjim-Admin: 1` + origin yang sama;
  server hanya mendengarkan di `127.0.0.1` (atur `HOST`/`PORT` lewat env), menolak dotfile,
  `server.js`, `package.json`, path `..`, dan ekstensi selain gambar. Tanpa `npm install`
  (hanya modul bawaan Node.js). `server.js` tidak wajib untuk GitHub Pages.

---

## Catatan & Batasan

- **Tanpa backend**: tidak ada database, akun pengguna, atau pembayaran. Semua tombol beli/tawar
  hanya membuka WhatsApp dengan pesan yang sudah terisi (nomor masih placeholder).
- **Asisten AI Sjim** di halaman Bantuan adalah *rule-based* lokal di `js/app.js` (fungsi `aiAnswer`).
  Jawaban dihitung dari isi `js/data.js` (jumlah stock tersedia, harga termurah, kategori), jadi
  otomatis ikut berubah bila data diubah. Tidak ada panggilan API.
- **Grup**: tautan WhatsApp pada daftar grup masih placeholder; `WEB STOK MLBB` diarahkan ke
  `#/stock-akun`, TikTok ke `https://www.tiktok.com/@sjim.id` (ganti sesuai akun kamu).
- **Game**: seluruh 39 produk saat ini ber-genre *Mobile Legends*, sehingga filter Free Fire &
  ROBLOX menampilkan empty state.
- Status terjual: 7 produk (`idx` 1, 5, 9, 13, 24, 31, 36); 32 tersedia.
- Aset gambar produk & banner diambil dari situs referensi lalu diolah lokal (resize/convert webp,
  rebrand Sjim). Pastikan kamu punya hak memakai aset tersebut sebelum publikasi.