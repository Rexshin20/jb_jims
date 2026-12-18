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
├─ css\style.css         # Seluruh styling (tema gelap-oranye, responsif desktop → mobile)
├─ js\data.js            # SEMUA data dummy toko (edit di sini)
├─ js\app.js             # Router hash + render semua halaman + interaksi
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
