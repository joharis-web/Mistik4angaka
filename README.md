# Mistik 4-Digit — Deploy ke Vercel

Aplikasi web statis yang **otomatis** menghasilkan angka **4 digit** berdasarkan **pola** hasil analisis:
- **Shio** (2025 = Ular → 5/6/9 kuat) — minimal 1 digit shio selalu hadir
- **Zodiak barat** (Leo → 1/4/9, Virgo → 2/5/8, dst.) — memengaruhi preferensi digit
- **Numerologi tanggal** (digit root YYYYMMDD) — wajib muncul minimal sekali
- **Mode jam**  
  - **Siang (13:00–16:59)** → cenderung **kecil/genap**, peluang *triple* kecil  
  - **Malam (17:00–23:59)** → cenderung **besar/ganjil**, peluang **double** lebih tinggi, digit pertama sering tinggi  
  - **Tengah Malam (00:00–02:59)** → ekstrem (0/9) & pengulangan kuat
- Konteks **tanggal & jam lokal** perangkat digunakan setiap generate.

**Tanpa input**. **Refresh / buka halaman** → sistem langsung menambah satu hasil baru ke tabel. Data **tersimpan di LocalStorage** (privat di perangkat).

## Struktur
```
index.html
style.css
script.js
```

## Deploy Super Cepat (Drag & Drop)
1. Buka **vercel.com/new** dan login.
2. Pilih **Deploy** via **Drag & Drop**.
3. Seret **ZIP** ini atau folder proyek ke sana.
4. Selesai! Dapatkan URL produksi.

> Tidak perlu `vercel.json` atau build. Ini pure static.

## Deploy via GitHub
1. Buat repo baru di GitHub, upload tiga file di atas.
2. Di **Vercel → Add New Project → Import Git Repository**.
3. Framework: **Other** / **Static** (Auto).
4. Root directory: **/** (default).
5. Deploy.

## Penyimpanan Data
- Hasil disimpan di **LocalStorage** dengan key: `mistik4_results_v1`.
- Tombol **Hapus Semua** akan mengosongkannya.

## Catatan Pola
- **Siang** → kecil/genap, peluang *triple* (3 sama) kecil.
- **Malam** → besar/ganjil, peluang **double** (2 sama).
- **Tengah malam** → bias 0/9 & pengulangan.
- Wajib mengandung **digit root** tanggal & minimal satu **digit shio**.

> Mapping angka shio & zodiak bersifat heuristik/tafsir, disesuaikan dengan pola dari dataset yang kamu berikan.
