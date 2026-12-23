/* ============================================================
   SJIM - Data dummy toko (edit di sini untuk ganti konten)
   - waNumber / japostWaNumber / csNumber: ganti ke nomor WA kamu (format 62xxx)
   - products[].sold: true = tampil stempel SOLD & tombol terkunci
   - rentals / japosts: array kosong = tampil empty state.
   ============================================================ */
window.SJIM_DATA = {
  "config": {
    "brandName": "Sjim",
    "domain": "SJIM.WEB.ID",
    "waNumber": "6281234567890",
    "japostWaNumber": "6281234567890",
    "csNumber": "6281234567890",
    "perPage": 20,
    "stockPerPageHome": 20,
    "searchPerPage": 12,
    "homeStockCount": 20,
    "groupTitle": "Gabung Grup Sjim",
    "groupDesc": "Grup JB, grup stock, sosmed & saluran WhatsApp — semua ada di satu halaman."
  },
  "categories": [
    {
      "id": "category-free-fire",
      "label": "Free Fire",
      "image": "assets/img/categories/free-fire.webp",
      "slug": "free-fire"
    },
    {
      "id": "category-mobile-legends",
      "label": "Mobile Legends",
      "image": "assets/img/categories/mobile-legends.webp",
      "slug": "mobile-legends"
    },
    {
      "id": "kategori-a495bc4a-b50a-468f-8afd-183eedd8c91c",
      "label": "ROBLOX",
      "image": "assets/img/categories/roblox.webp",
      "slug": "roblox"
    }
  ],
  "banners": [
    {
      "id": "banner-1",
      "image": "assets/img/banner-1.jpg",
      "alt": "Banner promo 1"
    },
    {
      "id": "banner-2",
      "image": "assets/img/banner-2.jpg",
      "alt": "Banner promo 2"
    },
    {
      "id": "banner-3",
      "image": "assets/img/banner-3.jpg",
      "alt": "Banner promo 3"
    }
  ],
  "products": [
    {
      "idx": 1,
      "id": "produk-b2f9c886-a64c-420a-ad19-4bab6cc8f325",
      "name": "MLBB PELAJAR",
      "game": "Mobile Legends",
      "price": 520000,
      "discountPrice": 450000,
      "rating": 5,
      "badge": "PELAJAR",
      "specs": [
        "ALL STOK NO GARANSI",
        "TAPI SUDAH DIAMANKAN ADMIN"
      ],
      "sold": false,
      "image": "assets/img/products/2-1.webp",
      "images": [
        "assets/img/products/2-1.webp",
        "assets/img/products/2-2.webp",
        "assets/img/products/2-3.webp",
        "assets/img/products/2-4.webp",
        "assets/img/products/2-5.webp"
      ]
    }
  ],
  "groups": [
    {
      "id": "web-top-up",
      "name": "WEB TOP UP 💎",
      "image": "assets/img/group-icon.png",
      "url": "https://wa.me/6281234567890",
      "internal": false
    },
    {
      "id": "tiktok-real",
      "name": "TIKTOK REAL",
      "image": "assets/img/group-icon.png",
      "url": "https://www.tiktok.com/@sjim.id",
      "internal": false
    },
    {
      "id": "web-stok-mlbb",
      "name": "WEB STOK MLBB",
      "image": "assets/img/group-icon.png",
      "url": "#/stock-akun",
      "internal": true
    },
    {
      "id": "grup-terbuka-1-30",
      "name": "GRUP TERBUKA 1-30",
      "image": "assets/img/group-icon.png",
      "url": "https://wa.me/6281234567890",
      "internal": false
    },
    {
      "id": "whatsapp-transaksi",
      "name": "WHATSAPP TRANSAKSI REAL REKBER",
      "image": "assets/img/group-icon.png",
      "url": "https://wa.me/6281234567890",
      "internal": false
    },
    {
      "id": "cek-akun-bermasalah",
      "name": "CEK AKUN BERMASALAH FF MLBB",
      "image": "assets/img/group-icon.png",
      "url": "https://wa.me/6281234567890",
      "internal": false
    },
    {
      "id": "saluran-japost-allgame",
      "name": "SALURAN JAPOST ALLGAME",
      "image": "assets/img/group-icon.png",
      "url": "https://wa.me/6281234567890",
      "internal": false
    }
  ],
  "rentals": [],
  "japosts": []
};
