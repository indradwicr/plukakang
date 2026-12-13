# plukakang 3.1 — Preview package

## Isi paket deploy
- `index.html`: aplikasi utama dengan status koneksi, IndexedDB offline catalog, adaptive theme, dan registrasi Service Worker.
- `admin.html`: Admin V4.1 dipertahankan tanpa perubahan fitur.
- `manifest.json`, `service-worker.js`, `icons/`: fondasi PWA dan update Service Worker.
- `api/publish.js`: endpoint publish dari source 3.0, dipertahankan.
- `vercel.json`: cache headers metadata.

## File yang sengaja TIDAK disertakan
`data.json` dan `version.json` tidak disertakan agar database aktif di branch Preview tidak tertimpa snapshot lama dari arsip 3.0. Pertahankan kedua file yang sudah ada di repository Preview. Database V4 tidak diubah.

## Perubahan tahap awal 3.1
1. Service Worker didaftarkan dari `index.html`.
2. App shell disimpan untuk fallback navigasi offline.
3. Data katalog terakhir yang berhasil dimuat disimpan ke IndexedDB.
4. Saat offline, aplikasi membaca katalog lokal terakhir.
5. Status Online/Offline ditampilkan di header.
6. Update Service Worker baru diberitahukan melalui banner; aktivasi dilakukan setelah pengguna memilih Perbarui.
7. Tema mengikuti preferensi sistem jika pengguna belum memilih Light/Dark manual.

## Batasan yang diketahui
- PWA harus dibuka online setidaknya sekali agar app shell dan katalog tersimpan.
- Admin dan publish API tetap membutuhkan koneksi internet.
- CDN Font Awesome/Google Fonts dicoba disimpan dalam runtime cache setelah berhasil dimuat online; tampilan ikon/font dapat fallback jika belum pernah dimuat.
- Paket belum dianggap Production-ready sebelum diuji pada deployment Preview, khususnya iOS Safari dan Android Chrome.
- Service Worker tidak dapat mendeteksi update saat perangkat benar-benar offline.

## Deployment aman
1. Buat backup/commit pada branch Preview `plukakang-2.0`.
2. Upload file paket ke root branch Preview; jangan upload/replace `data.json` dan `version.json`.
3. Pastikan nama file tepat seperti di paket (bukan `.txt`).
4. Uji online: load katalog dan pastikan status Online.
5. Uji offline setelah satu kali load online: buka ulang aplikasi dan cari produk.
6. Uji update Service Worker pada Preview.
7. Jangan merge ke Production sebelum semua pengujian lolos.

## Stage 2 — Home Dashboard
- Ringkasan total produk dan brand dihitung langsung dari katalog yang berhasil dimuat; tidak memakai angka statis.
- Akses cepat menuju Katalog dan Tools.
- Cuplikan empat entri katalog ditampilkan dari data aktual.
- Kartu brand lama tetap dipertahankan sebagai jalur navigasi utama kategori.
- Tidak menambah tab navigasi baru dan tidak mengubah format database V4.
