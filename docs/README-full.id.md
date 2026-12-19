# Keelscore: full documentation

Versi ringkas untuk juri: [README.id.md](../README.id.md).

| Video demo (1:39) | Aplikasi | Repo |
|---|---|---|
| https://x.com/nayrbryanGaming/status/2132023017970815481 | https://keelscore.vercel.app | https://github.com/VBryanKwandou/keelscore |

| Video demo (1:39) | Aplikasi | Repo |
|---|---|---|
| https://x.com/nayrbryanGaming/status/2132023017970815481 | https://keelscore.vercel.app | https://github.com/VBryanKwandou/keelscore |

**Periksa lunasnya sebelum memegang koinnya.**

[English](README-full.md) · Bahasa Indonesia

Keelscore memeriksa kesehatan dan keamanan token Solana. Tempel nama koin, id CoinGecko, atau alamat mint Solana. Tiga agen AI mengumpulkan data CoinGecko dan Solana lalu membandingkan koin itu dengan kategorinya. Setelah itu kode dengan aturan tetap memberi nilai pada sepuluh pemeriksaan (0, 50, atau 100) dan merangkumnya menjadi satu peringkat: **Healthy** (sehat), **Caution** (waspada), atau **Risky** (berisiko). Setiap angka di laporan tertaut ke respons API mentah asalnya. Hash laporan bisa Anda catat di Solana devnet dengan dompet sendiri, sehingga siapa pun bisa membuktikan peringkat itu tidak diubah belakangan.

Keelscore menilai kondisi token saat ini. Keelscore **tidak** meramal harga, dan backtest proyek ini, yang diterbitkan utuh, menunjukkan mengapa klaim seperti itu tidak boleh dibuat.

Label peringkat di aplikasi tetap memakai bahasa Inggris (Healthy, Caution, Risky) agar sama dengan hash laporan dan memo di Solana.

**Aplikasi live:** https://keelscore.vercel.app

![Beranda Keelscore, tema terang](screenshots/home-light.png)

---

## Daftar isi

1. [Mengapa Keelscore dibuat](#1-mengapa-keelscore-dibuat)
2. [Yang Anda dapat dalam 30 detik](#2-yang-anda-dapat-dalam-30-detik)
3. [Dua contoh nyata berdampingan](#3-dua-contoh-nyata-berdampingan)
4. [Mulai cepat](#4-mulai-cepat)
5. [Pemasangan per sistem operasi](#5-pemasangan-per-sistem-operasi)
6. [Konfigurasi](#6-konfigurasi)
7. [Halaman](#7-halaman)
8. [Referensi API HTTP](#8-referensi-api-http)
9. [Isi laporan, kolom demi kolom](#9-isi-laporan-kolom-demi-kolom)
10. [Peran CoinGecko API](#10-peran-coingecko-api)
11. [Peran Solana](#11-peran-solana)
12. [Cara kerja agen](#12-cara-kerja-agen)
13. [Rubrik dan rumus](#13-rubrik-dan-rumus)
14. [Contoh hitung manual](#14-contoh-hitung-manual)
15. [Gerbang angka](#15-gerbang-angka)
16. [Hash laporan](#16-hash-laporan)
17. [Mencatat dan memverifikasi di Solana devnet](#17-mencatat-dan-memverifikasi-di-solana-devnet)
18. [Dasar ilmiah](#18-dasar-ilmiah)
19. [Bukti: backtest dan hasil jujurnya](#19-bukti-backtest-dan-hasil-jujurnya)
20. [Analisis nyata 12 Desember 2026](#20-analisis-nyata-12-desember-2026)
21. [Bahasa, tema, dan aksesibilitas](#21-bahasa-tema-dan-aksesibilitas)
22. [Tes](#22-tes)
23. [Struktur proyek](#23-struktur-proyek)
24. [Deploy](#24-deploy)
25. [Mengatasi masalah](#25-mengatasi-masalah)
26. [Tanya jawab](#26-tanya-jawab)
27. [Keamanan dan privasi](#27-keamanan-dan-privasi)
28. [Batasan dan risiko](#28-batasan-dan-risiko)
29. [Catatan perubahan](#29-catatan-perubahan)
30. [Atribusi, lisensi, dan kredit](#30-atribusi-lisensi-dan-kredit)
31. [Lampiran: respons API nyata lengkap](#31-lampiran-respons-api-nyata-lengkap)

---

## 1. Mengapa Keelscore dibuat

Kebanyakan pembeli token Solana tidak pernah melihat beberapa fakta yang menentukan apakah mereka bisa dirugikan:

- **Apakah masih ada yang bisa mencetak token baru?** Kalau *mint authority* token masih aktif, pemegang kunci itu bisa menambah suplai kapan saja dan mengencerkan semua pemegang.
- **Apakah ada yang bisa membekukan token saya?** Kalau *freeze authority* masih aktif, kunci itu bisa membekukan akun token pemegang mana pun sehingga tidak bisa dijual.
- **Apakah segelintir dompet menguasai sebagian besar suplai?** Kalau sepuluh alamat memegang mayoritas, beberapa penjual saja bisa menjatuhkan harga.
- **Apakah likuiditasnya cukup untuk keluar?** Pool yang tipis membuat satu order jual menggeser harga jauh.
- **Apakah volumenya asli?** Volume yang jauh di atas kapitalisasi pasar sering menandakan wash trading.

Fakta ini publik. Semuanya ada di data pasar dan data onchain CoinGecko serta di akun mint token di Solana. Hanya saja tersebar di beberapa API dan explorer, dan butuh waktu serta pengetahuan untuk membacanya.

Laporan Rug Pull 2025 dari Solidus Labs memperkirakan sekitar 98,7% token yang diluncurkan di Pump.fun dan 93% pool Raydium menunjukkan ciri pump-and-dump atau rug pull ([laporan](https://www.soliduslabs.com/reports/solana-rug-pulls-pump-dumps-crypto-compliance); Pump.fun membantah angka itu). Berapa pun angka tepatnya, tanda bahayanya bisa dibaca sebelum membeli. Keelscore membacakannya dalam sekitar sepuluh detik dan menunjukkan buktinya, jadi Anda tidak perlu sekadar percaya.

**Untuk siapa**

| Orang | Yang mereka lakukan dengan Keelscore |
|---|---|
| Pembeli ritel yang hendak membeli memecoin | Menempel alamat mint dari grup chat atau DEX, melihat Risky karena "mint authority masih aktif", lalu batal membeli |
| Pemegang jangka panjang | Memeriksa ulang koin yang sudah dimiliki; melihat apakah likuiditas atau konsentrasi pemegang berubah |
| Moderator komunitas | Mencatat hash laporan di devnet dan membagikan transaksinya, supaya grup bisa memverifikasi peringkat itu nanti |
| Peneliti atau peninjau | Membaca rubrik, sitasi, dan backtest; menjalankan ulang backtest dengan `npm run backtest` |

---

## 2. Yang Anda dapat dalam 30 detik

1. Ketik `bonk` (atau `jupiter-exchange-solana`, atau alamat mint Solana apa pun) lalu tekan **Analyze**.
2. Halaman menampilkan tiga langkah agen selama server bekerja (biasanya 2 sampai 14 detik di mesin lokal; lihat [bagian 20](#20-analisis-nyata-12-desember-2026)).
3. Laporan menampilkan:
   - **peringkat** (Healthy, Caution, atau Risky) dan **skor** 0 sampai 100;
   - baris merah **knockout** kalau mint authority atau freeze authority masih aktif;
   - tabel **sepuluh indikator**, masing-masing dengan nilai, aturan persisnya, skor, dan tautan bukti (`E1`, `E2`, ..., `E-calc`);
   - **temuan** yang membandingkan koin dengan rekan sekategori di CoinGecko;
   - **argumen terkuat yang menentang** peringkat, sengaja ditulis;
   - **pemeriksaan yang bisa Anda lakukan sendiri** di explorer;
   - **pemeriksaan silang** antara data authority CoinGecko dan Solana RPC;
   - kalimat yang **ditolak gerbang angka**, ditampilkan terbuka;
   - **jejak agen** lengkap (setiap panggilan alat, durasi, dan keputusan gerbang);
   - **hash laporan** serta tombol untuk mengunduh JSON dan mencatatnya di devnet.
4. Klik tautan bukti mana pun untuk membuka panel berisi JSON mentah respons API itu, path endpoint, dan waktu pengambilan.

---

## 3. Dua contoh nyata berdampingan

Kedua laporan di bawah dihasilkan oleh kode yang sama pada menit yang sama, 12 Desember 2026, dari CoinGecko API yang sama.

| | Bonk (`bonk`) | AI Frontier (`58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ`) |
|---|---|---|
| Peringkat | **Healthy** | **Risky** |
| Skor | 80,0 | 30,0 |
| Mint authority (Solana RPC) | dicabut | **aktif** (`Gvu8…fZSk`): knockout |
| Freeze authority (Solana RPC) | dicabut | dicabut |
| Kedalaman likuiditas | sekitar $656 ribu | sekitar $121 ribu |
| Volume 24 jam / kapitalisasi | 0,06 | 13,6 (kemungkinan wash trading) |
| Pengguna watchlist | sekitar 210.000 | 12 |
| Porsi 10 pemegang teratas | 40% | 72% |
| Lama riwayat harga | 1.445 hari | 21 hari |

Fakta penentu untuk AI Frontier tidak terlihat di grafik harga mana pun. Ia hanya satu kolom di akun mint token di Solana: mint authority masih aktif, jadi pemegang kunci itu bisa mencetak token baru kapan saja. Keelscore membaca kolom itu langsung dari Solana RPC dan menjadikannya knockout: apa pun hasil sembilan pemeriksaan lain, peringkatnya Risky.

---

## 4. Mulai cepat

```bash
git clone https://github.com/VBryanKwandou/keelscore.git
cd keelscore
npm ci
cp .env.example .env.local        # lalu isi key CoinGecko Anda di .env.local
npm run dev                       # http://localhost:3000
```

Buka http://localhost:3000, ketik `bonk`, tekan **Analyze**.

**Sekali klik di Windows:** klik dua kali `Keelscore.cmd`. Skrip ini memasang paket, membuat `.env.local` dari `.env.example` bila belum ada, membangun aplikasi, menjalankannya, dan membuka browser.

**Peluncur untuk semua OS:**

```bash
node scripts/launch.mjs install   # npm ci + .env.local dari .env.example
node scripts/launch.mjs start     # build bila perlu, jalankan di http://localhost:3000, buka browser
node scripts/launch.mjs test      # type-check + unit test
node scripts/launch.mjs check     # satu analisis BONK langsung ke aplikasi yang sedang jalan
```

**Skrip npm**

| Skrip | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan hot reload di port 3000 |
| `npm run build` | Build produksi (`.next/`) |
| `npm start` | Menjalankan build produksi |
| `npm run type-check` | `tsc --noEmit` untuk seluruh proyek (mode strict) |
| `npm test` | Menjalankan semua unit test di `tests/` dengan `tsx` (tanpa jaringan) |
| `npm run backtest` | Menjalankan ulang backtest ke CoinGecko dan menulis `data/backtest-latest.json` |

---

## 5. Pemasangan per sistem operasi

Yang dibutuhkan hanya **Node.js 18 atau lebih baru** (disarankan 20 LTS) dan **key CoinGecko API** dengan akses Pro API. Tidak perlu database, Docker, atau Solana CLI.

### Windows 10 / 11

1. Pasang Node.js LTS dari https://nodejs.org (centang "Add to PATH").
2. Unduh atau clone repositori.
3. Klik dua kali `Keelscore.cmd`. Jalankan pertama butuh satu sampai tiga menit (instal dan build).
4. Peluncur membuat `.env.local` dari `.env.example` dan memberi peringatan bila key CoinGecko belum ada. Buka `.env.local` di editor apa pun, tempel key setelah `COINGECKO_API_KEY=`, simpan, lalu jalankan `Keelscore.cmd` lagi. Aplikasi berjalan di http://localhost:3000 dan browser terbuka otomatis.

Alternatif PowerShell:

```powershell
git clone https://github.com/VBryanKwandou/keelscore.git
cd keelscore
npm ci
Copy-Item .env.example .env.local
notepad .env.local
npm run build; if ($?) { npm start }
```

### macOS

```bash
brew install node@20           # atau installer dari nodejs.org
git clone https://github.com/VBryanKwandou/keelscore.git && cd keelscore
npm ci && cp .env.example .env.local && open -e .env.local
npm run build && npm start
```

### Linux (Debian / Ubuntu)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git
git clone https://github.com/VBryanKwandou/keelscore.git && cd keelscore
npm ci && cp .env.example .env.local && nano .env.local
npm run build && npm start
```

### Memastikan sudah berjalan

```bash
curl -s -X POST http://localhost:3000/api/analyze \
  -H "content-type: application/json" \
  -d '{"query":"bonk"}' | head -c 400
```

Hasilnya JSON yang diawali `{"version":"keelscore/v1", ...`.

---

## 6. Konfigurasi

Semua pengaturan berupa variabel lingkungan, dibaca dari `.env.local` saat pengembangan dan dari pengaturan host saat produksi. `.env.local` tidak masuk git.

| Variabel | Wajib | Bawaan | Fungsi |
|---|---|---|---|
| `COINGECKO_API_KEY` | ya | tidak ada | Key CoinGecko Pro API. Hanya dipakai di server, dikirim lewat header `x-cg-pro-api-key`. Tidak pernah dikirim ke browser dan dihapus dari setiap path endpoint yang disimpan sebagai bukti. |
| `GEMINI_API_KEY` | tidak | tidak ada | Menjalankan tiga agen. Tanpa key ini aplikasi memakai jalur deterministik dan tetap menghasilkan laporan lengkap dengan skor yang sama. |
| `GEMINI_MODEL` | tidak | `gemini-3.5-flash` | Model yang dipakai agen. |
| `SOLANA_RPC_URL` | tidak | `https://api.mainnet-beta.solana.com` | RPC mainnet untuk membaca akun mint (hanya baca). RPC pribadi menghindari batas laju RPC publik. |
| `NEXT_PUBLIC_SOLANA_DEVNET_RPC` | tidak | `https://api.devnet.solana.com` | RPC devnet yang dipakai browser untuk mengirim dan membaca transaksi memo. |

**Batas waktu dan batas yang tertanam di kode**

| Pengaturan | Nilai | Alasan |
|---|---|---|
| Batas waktu permintaan CoinGecko | 12 detik | Satu endpoint lambat tidak boleh menggantung seluruh analisis |
| Cache respons CoinGecko | 60 detik per URL | Analisis berulang untuk koin yang sama tidak menghabiskan kredit API |
| Anggaran waktu agen | 50 detik | Batas fungsi serverless 60 detik; setelah 50 detik pipeline selesai secara deterministik |
| Panjang `query` | 1 sampai 100 karakter | Menolak input kosong dan input berlebihan |
| Rekan sekategori | sampai 20 | Cukup untuk median, cukup kecil agar tetap cepat |

---

## 7. Halaman

| Path | Isi |
|---|---|
| `/` | Hero dengan kolom pencarian, tiga tombol contoh (`bonk`, `jupiter-exchange-solana`, dan satu memecoin baru yang dipilih langsung dari pool trending dan pool baru CoinGecko), kartu contoh laporan, alur agen, dan simulator rubrik interaktif yang menjalankan fungsi penilaian asli di browser |
| `/analyze?q=<query>` | Menjalankan analisis dan menampilkan laporan lengkap. Tanpa `q`, halaman menampilkan kolom pencarian dan contoh |
| `/method` | Rubrik lengkap dengan ambang, satuan, dan sitasi tiap indikator; rumus skor; aturan knockout; aturan di luar cakupan |
| `/proof` | Backtest: uji utama, uji ketahanan, dan uji eksploratif drawdown, dengan setiap rho, nilai p, dan N, dibaca langsung dari `/api/backtest` |
| `/verify` | Tempel signature transaksi devnet dan pilih file JSON laporan; halaman membaca memo dari devnet dan menghitung ulang hash di browser Anda |

Tautan bisa membawa `?lang=<kode>` (misalnya `/?lang=ja`) untuk membuka halaman dalam bahasa tertentu.

---

## 8. Referensi API HTTP

Semua route adalah route handler Next.js di `app/api/` dan mengembalikan JSON. Tidak ada yang butuh autentikasi; key CoinGecko tetap di server.

### `POST /api/analyze`

Menjalankan satu analisis lengkap.

```http
POST /api/analyze
content-type: application/json

{ "query": "bonk" }
```

`query` berisi nama koin, id koin CoinGecko, atau alamat mint Solana (base58, 32 sampai 44 karakter), 1 sampai 100 karakter setelah dipangkas.

| Status | Isi | Kapan |
|---|---|---|
| 200 | Objek `Report` (lihat [bagian 9](#9-isi-laporan-kolom-demi-kolom)) | Analisis selesai, dalam mode apa pun |
| 400 | `{ "error": "Body must be JSON: { \"query\": string }" }` | Body bukan JSON |
| 400 | `{ "error": "query must be 1 to 100 characters" }` | Kosong atau terlalu panjang |
| 404 | `{ "error": "<alasan>" }` | Tidak ada koin CoinGecko maupun mint Solana yang cocok |
| 500 | `{ "error": "Analysis failed: <pesan>" }` | Kegagalan tak terduga (misalnya CoinGecko sedang down) |

Route berjalan di runtime Node.js dengan `maxDuration = 60` detik dan tidak pernah di-cache (`dynamic = "force-dynamic"`). Contoh respons lengkap ada di [lampiran](#31-lampiran-respons-api-nyata-lengkap).

### `GET /api/example`

Memilih satu token Solana yang sedang aktif dari pool trending dan pool baru di CoinGecko, untuk tombol contoh "memecoin baru".

```json
{ "mint": "<mint base58>", "symbol": "BEAT", "name": "...", "attribution": "Powered by CoinGecko API" }
```

Mengembalikan 404 `{ "error": "no trending Solana token available right now" }` bila tidak ada yang cocok.

### `GET /api/backtest`

Mengembalikan `data/backtest-latest.json` hasil `npm run backtest`: `generatedAt`, `method`, `universe`, `thresholdsSource`, `results`, `robustness`, `exploratory`, `limitations`, `attribution`. 404 bila file belum ada.

### `GET /api/version`

```json
{ "commit": "<sha git atau \"local\">", "builtAt": "<waktu build atau \"local\">" }
```

### Memanggil API dari kode

```ts
const res = await fetch("http://localhost:3000/api/analyze", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ query: "jupiter-exchange-solana" }),
});
if (!res.ok) throw new Error((await res.json()).error);
const report = await res.json();
console.log(report.coin.name, report.outlook, report.score);
```

```python
import requests
r = requests.post("http://localhost:3000/api/analyze", json={"query": "bonk"}, timeout=70)
r.raise_for_status()
rep = r.json()
print(rep["coin"]["name"], rep["outlook"], rep["score"])
```

---

## 9. Isi laporan, kolom demi kolom

Tipe data ada di `lib/types.ts`.

| Kolom | Tipe | Arti |
|---|---|---|
| `version` | `"keelscore/v1"` | Versi format laporan; ikut di-hash |
| `mode` | `"agentic" \| "partial" \| "deterministic"` | `agentic`: semua agen jalan di Gemini. `partial`: sebagian agen jalan, sisanya diselesaikan kode. `deterministic`: tidak ada agen (tanpa key, error, atau anggaran waktu habis) |
| `agentsRun` | `string[]` | Agen mana (`A1`, `A2`, `A3`) yang benar-benar jalan di model |
| `query` | `string` | Teks yang diketik pengguna |
| `asOf` | waktu ISO | Kapan analisis dimulai; ikut di-hash |
| `coin` | objek | `coinId`, `mint`, `name`, `symbol`, `image`, `categories`, `priceUsd`, `marketCapUsd` |
| `indicators` | `Indicator[10]` | Satu baris per pemeriksaan: `id`, `dimension`, `name`, `value`, `display`, `score` (0, 50, 100), `rule`, `evidenceIds`, `available`, `reason` |
| `score` | angka | Rata-rata sepuluh skor, satu desimal |
| `outlook` | `"Healthy" \| "Caution" \| "Risky"` | Peringkat |
| `knockout` | boolean | `true` bila D2a atau D2b bernilai 0 |
| `findings` | `{ text, evidenceIds }[]` | Perbandingan dengan kategori dari A2, setelah gerbang angka |
| `counterArgument` | string | Argumen terkuat yang menentang peringkat, dari A3 |
| `selfChecks` | `string[]` | Sampai empat pemeriksaan yang bisa dilakukan pengguna di explorer |
| `rejected` | `{ agent, text, reason }[]` | Kalimat yang dibuang gerbang angka, ditampilkan di UI |
| `crossChecks` | `{ name, ok, detail }[]` | CoinGecko vs Solana RPC untuk mint authority dan freeze authority |
| `evidence` | `Evidence[]` | Setiap respons mentah: `id`, `source` (`coingecko` atau `solana-rpc`), `endpoint` (tanpa key), `fetchedAt`, `data` |
| `trace` | `TraceStep[]` | Setiap panggilan alat, keputusan gerbang, dan langkah paksa: `agent`, `kind`, `name`, `detail`, `evidenceId`, `ok`, `ms` |
| `hash` | string hex | SHA-256 dari subset yang dinilai, dalam bentuk kanonik (lihat [bagian 16](#16-hash-laporan)) |
| `attribution` | string | `"Powered by CoinGecko API"` |
| `model` | string | Nama model bila agen berjalan |
| `durationMs` | angka | Waktu server untuk seluruh analisis |

**Id bukti.** `E1`, `E2`, ... dinomori sesuai urutan respons tiba. `E-calc` menyimpan nilai yang dihitung kode dari bukti lain (misalnya rasio turnover, jumlah cadangan pool, imbal hasil 30 hari dikurangi SOL), sehingga angka turunan pun punya sumber.

---

## 10. Peran CoinGecko API

CoinGecko adalah sumber data utama: **delapan dari sepuluh indikator** berasal dari CoinGecko, ditambah perbandingan kategori, pencarian koin, tombol contoh langsung, dan semua masukan backtest. Semua panggilan menuju Pro API (`https://pro-api.coingecko.com/api/v3`) dari server, dengan key di header `x-cg-pro-api-key`.

| Endpoint | Dipakai oleh | Indikator atau fungsi |
|---|---|---|
| `/search?query=` | A1 `search_coin` | Mengubah nama yang diketik menjadi id koin |
| `/coins/{id}` | A1 `get_coin` | Alamat mint Solana, kategori, D1b turnover (volume 24 jam, kapitalisasi), D1c pengguna watchlist, D3b kapitalisasi / FDV, cek di luar cakupan |
| `/coins/{id}/market_chart` (dan `solana`) | A1 `get_market_chart`; backtest | D3a imbal hasil 30 hari dikurangi SOL, D3c lama riwayat harga; semua masukan backtest |
| `/onchain/networks/solana/tokens/{mint}/info` | A1 `get_onchain_token` | D2c porsi 10 pemegang teratas, D2d `gt_score` GeckoTerminal, mint authority dan freeze authority versi CoinGecko (untuk pemeriksaan silang) |
| `/onchain/networks/solana/tokens/{mint}/pools` | A1 `get_pools` | D1a kedalaman likuiditas (jumlah `reserve_in_usd`) |
| `/onchain/networks/solana/tokens/{mint}/top_holders` | A1 `get_top_holders` | Rincian pemegang di laporan |
| `/coins/markets?category=` dan `/coins/categories/list` | A2 `get_category_peers`; backtest | Rekan sekategori (median kapitalisasi, median imbal hasil 30 hari, peringkat); universe backtest dan pengecualian stablecoin serta aset wrapped |
| `/onchain/networks/solana/trending_pools` dan `/new_pools` | `/api/example` | Tombol contoh "memecoin baru", dipilih langsung |

**Token tanpa halaman koin di CoinGecko.** Banyak token Solana baru sudah punya data onchain (pool, pemegang, `gt_score`) tetapi belum punya halaman koin. Keelscore lalu menilai dari data onchain saja; pemeriksaan pasar yang butuh halaman koin bernilai 0 dengan alasan "data not available". Analisis MOONCAT dan Trump Accounts di [bagian 20](#20-analisis-nyata-12-desember-2026) menunjukkan hal ini.

**Pemakaian kredit.** Satu analisis biasanya memanggil CoinGecko 7 sampai 9 kali. Respons di-cache 60 detik per URL.

---

## 11. Peran Solana

Solana dipakai di dua tempat: sebagai **sumber kebenaran** untuk dua pemeriksaan keamanan terpenting, dan sebagai **notaris publik** untuk laporan.

### Mainnet: membaca akun mint (hanya baca)

```ts
connection.getParsedAccountInfo(new PublicKey(mint))  // jsonParsed
// -> data.parsed.info.mintAuthority, freezeAuthority, supply, decimals
```

- `mintAuthority === null` berarti tidak ada yang bisa membuat token baru: D2a bernilai 100. Authority yang dipindah ke alamat "burn" (`1111…1111`) juga dihitung dicabut (PONKE di bagian 20).
- `freezeAuthority === null` berarti tidak ada yang bisa membekukan akun pemegang: D2b bernilai 100.
- Nilai lain bernilai 0 dan memicu **knockout**: peringkatnya Risky berapa pun skornya.
- Info token onchain CoinGecko juga melaporkan kedua authority. Keelscore membandingkan keduanya dan menampilkan hasilnya di **pemeriksaan silang**. Kalau berbeda, data chain yang dipakai.

### Devnet: menotariskan laporan

Setelah analisis, pengguna bisa mencatat hash laporan di Solana devnet dengan **dompet browser miliknya sendiri**. Tidak ada dompet server dan aplikasi tidak pernah meminta airdrop. Dompet menandatangani satu transaksi berisi satu instruksi ke program SPL Memo (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`):

```
keelscore:v1:<coinId atau mint>:<skor>:<peringkat>:<hash sha256>
```

Dompet yang didukung (dideteksi dari provider yang disuntikkan): Phantom, Solflare, Backpack, Coinbase Wallet, Trust Wallet, dan dompet lain yang menyuntikkan provider Solana standar. Biayanya 5.000 lamport SOL devnet.

---

## 12. Cara kerja agen

```
query
  -> A1 Agen data          (memilih dari 7 alat CoinGecko dan Solana RPC)
  -> gerbang masukan       (kode: 10 masukan lengkap? ambil yang kurang)
  -> penilaian oleh kode   (ambang tetap, tanpa model)
  -> A2 Agen riset         (rekan sekategori, 3 sampai 6 temuan dengan id bukti)
  -> A3 Agen penjelas      (satu alasan per pemeriksaan, argumen tandingan, pemeriksaan mandiri)
  -> gerbang angka         (buang kalimat yang angkanya tidak ada di bukti yang dikutip)
  -> laporan + hash SHA-256
```

**A1 Agen data.** Alat: `search_coin`, `get_coin`, `get_market_chart`, `get_onchain_token`, `get_pools`, `get_top_holders`, `read_solana_mint`. Model memutuskan alat mana yang dipanggil dan urutannya, dalam loop ReAct (bernalar, memanggil alat, membaca hasil) lewat function calling Gemini. Setiap hasil alat menjadi catatan bukti bernomor.

**Gerbang masukan.** Kode memastikan sepuluh masukan ada di penyimpanan bukti, atau tercatat tidak tersedia setelah panggilan sungguhan. Kalau ada yang kurang, agen diminta sekali lagi; setelah itu kode mengambil sisanya sendiri dan jejak mencatat "langkah paksa". Agen tidak bisa melewatkan pemeriksaan agar koin terlihat lebih baik.

**Penilaian.** Kode mengubah masukan menjadi 0, 50, atau 100 dengan ambang di `lib/rubric.ts`, lalu mengambil rata-rata berbobot sama. Tidak ada model bahasa yang menyentuh langkah ini. Data yang sama selalu menghasilkan skor yang sama.

**A2 Agen riset.** Alat: `get_category_peers`. Membandingkan koin dengan sampai 20 rekan dari kategori utamanya di CoinGecko (median kapitalisasi, median imbal hasil 30 hari, peringkat koin) dan menulis 3 sampai 6 temuan yang masing-masing mengutip id bukti.

**A3 Agen penjelas.** Menerima skor dalam keadaan hanya-baca. Menulis satu alasan per indikator, argumen terkuat yang menentang peringkat, dan sampai empat pemeriksaan untuk pengguna. A3 tidak bisa mengubah skor: kode menimpa skor apa pun yang ia keluarkan.

**Cadangan deterministik.** Tanpa `GEMINI_API_KEY`, saat Gemini gagal, atau saat anggaran 50 detik habis, pipeline yang sama diselesaikan oleh kode dan alasannya diisi dari template. Laporan menulis `mode: "deterministic"` atau `"partial"` dan mencantumkan `agentsRun`. Skornya identik di semua mode karena selalu dihitung kode.

---

## 13. Rubrik dan rumus

| Id | Dimensi | Pemeriksaan | 100 | 50 | 0 | Sumber |
|---|---|---|---|---|---|---|
| D1a | Pasar | Kedalaman likuiditas: jumlah `reserve_in_usd` semua pool Solana token itu | ≥ $1.000.000 | ≥ $100.000 | di bawahnya | Pool onchain CoinGecko |
| D1b | Pasar | Turnover = volume 24 jam / kapitalisasi | 0,01 sampai 1,0 | 0,002 sampai 0,01, atau 1,0 sampai 3,0 | selain itu (mati, atau kemungkinan wash trading) | Koin CoinGecko |
| D1c | Pasar | Perhatian investor: `watchlist_portfolio_users` | ≥ 100.000 | ≥ 10.000 | di bawahnya | Koin CoinGecko |
| D2a | Keamanan onchain | Mint authority dicabut | null | (tidak ada) | aktif: **knockout** | Solana RPC |
| D2b | Keamanan onchain | Freeze authority dicabut | null | (tidak ada) | aktif: **knockout** | Solana RPC |
| D2c | Keamanan onchain | Porsi 10 pemegang teratas | ≤ 30% | ≤ 50% | di atas 50% | Info token onchain CoinGecko |
| D2d | Keamanan onchain | Skor kepercayaan GeckoTerminal `gt_score` | ≥ 70 | ≥ 40 | di bawahnya | Info token onchain CoinGecko |
| D3a | Kinerja | Imbal hasil 30 hari dikurangi imbal hasil 30 hari SOL | > 0 | −20 pp sampai 0 | di bawah −20 pp | Market chart CoinGecko |
| D3b | Tokenomics | Kapitalisasi / FDV (beban dilusi) | ≥ 0,8 | ≥ 0,5 | di bawahnya | Koin CoinGecko |
| D3c | Ketahanan | Lama riwayat harga (hari) | ≥ 365 | ≥ 90 | di bawahnya | Market chart CoinGecko |

Nilai yang tidak tersedia bernilai **0** dengan alasan "data not available". Data yang hilang tidak pernah menguntungkan koin.

**Rumus**

```
turnover            = total_volume_usd / market_cap_usd
kedalaman likuiditas = Σ reserve_in_usd di semua pool Solana token itu
D3a (pp)            = (P_t / P_{t-30h} − 1)·100 − (SOL_t / SOL_{t-30h} − 1)·100
kapitalisasi / FDV  = market_cap_usd / fully_diluted_valuation_usd
lama riwayat        = (stempel harga terakhir − stempel harga pertama) / 86.400.000 ms

S        = (1/10) · Σ skor_i                     (Simple Additive Weighting, bobot sama, satu desimal)
knockout = (skor_D2a = 0) atau (skor_D2b = 0)

peringkat = Risky    bila knockout
          = Healthy  bila S ≥ 70
          = Caution  bila 40 ≤ S < 70
          = Risky    bila S < 40
```

**Di luar cakupan.** Koin dalam kategori "Stablecoins", serta aset wrapped atau bridged (nama kategorinya memuat "Wrapped" atau "Bridged"), tidak dinilai; laporan mengembalikan `outOfScope` beserta alasannya. Kesehatan stablecoin ditentukan cadangan dan penebusannya, bukan oleh pemeriksaan ini.

**Mengapa ambang ini.** Ambang ini aturan terbuka milik proyek, dipilih sebagai angka bulat yang mudah diingat pemegang token. Ambang tidak diambil dari makalah yang disitasi; makalah menjelaskan mengapa tiap indikator penting. Backtest adalah pengujinya, dan hasilnya tetap diterbitkan meski tidak menguntungkan.

---

## 14. Contoh hitung manual

Bonk, 12 Desember 2026 (respons lengkap ada di lampiran):

| Id | Nilai | Aturan yang berlaku | Skor |
|---|---|---|---|
| D1a | $660,93 ribu | ≥ $100.000 tetapi di bawah $1.000.000 | 50 |
| D1b | 0,0580 | di antara 0,01 dan 1,0 | 100 |
| D1c | 209.892 | ≥ 100.000 | 100 |
| D2a | dicabut | null | 100 |
| D2b | dicabut | null | 100 |
| D2c | 40,38% | ≤ 50% tetapi di atas 30% | 50 |
| D2d | 54,5 | ≥ 40 tetapi di bawah 70 | 50 |
| D3a | −0,4 pp | di antara −20 pp dan 0 | 50 |
| D3b | 1,00 | ≥ 0,8 | 100 |
| D3c | 1.445 hari | ≥ 365 | 100 |

S = (50 + 100 + 100 + 100 + 100 + 50 + 50 + 50 + 100 + 100) / 10 = 800 / 10 = **80,0**. Tidak ada knockout. 80,0 ≥ 70, jadi peringkatnya **Healthy**.

AI Frontier: D2a aktif, jadi knockout berlaku. Skornya 35,0 (30,0 pada analisis untuk video beberapa jam kemudian) memang sudah Risky, tetapi knockout membuatnya Risky sekalipun sembilan pemeriksaan lain bernilai 100.

---

## 15. Gerbang angka

Model bahasa suka mengarang angka. Keelscore tidak membiarkan angka karangan sampai ke pengguna.

1. Setelah A2 dan A3 menulis teks, kode mengambil setiap angka di tiap kalimat (uang, persen, akhiran `K`/`M`/`B`, kata seperti "million").
2. Kode mengabaikan pengenal yang hanya mirip angka: id bukti (`E3`), id indikator (`D2a`), tanggal, alamat Solana, "top 10", "A1".
3. Setiap angka yang tersisa harus cocok dengan nilai di bukti yang dikutip kalimat itu, atau nilai yang disimpan kode di `E-calc`, setelah dibulatkan ke presisi yang tertulis ("$660.93K" cocok dengan 660.933,7169).
4. Kalimat yang gagal **dibuang**, lalu dicantumkan di laporan pada bagian "Rejected by the number gate" beserta alasannya. Tidak ada yang disembunyikan.

Contoh nyata (AI Frontier): sebuah agen menulis "the revoked freeze authority ... administrative risk is partially mitigated". Gerbang menolak kalimat itu karena angkanya tidak didukung bukti yang dikutip, dan laporan menampilkan penolakannya.

Kode: `lib/engine/gate.ts`. Tes: `tests/gate.test.ts`. Setelah gerbang, `lib/engine/format.ts` merapikan format angka (misalnya desimal mentah yang panjang) tanpa mengubah nilainya.

---

## 16. Hash laporan

```
hash = SHA-256( canonicalJson({
  version, coinId, mint, asOf,
  indicators: [{ id, score, value }, ...],
  score, outlook
}) )
```

`canonicalJson` mengurutkan kunci objek dan membuang nilai `undefined`, sehingga laporan yang sama selalu menghasilkan string yang sama. Fungsinya memakai Web Crypto, jadi `lib/hash.ts` berjalan sama persis di server dan di browser. Hash mencakup semua yang menentukan peringkat; susunan kata temuan dan alasan tidak ikut di-hash.

Memeriksa hash sendiri di konsol browser:

```js
const r = await (await fetch("report.json")).json();   // file yang Anda unduh
const canon = (v) => v === null || typeof v !== "object" ? JSON.stringify(v ?? null)
  : Array.isArray(v) ? "[" + v.map(canon).join(",") + "]"
  : "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
const subset = { version: r.version, coinId: r.coin.coinId, mint: r.coin.mint, asOf: r.asOf,
  indicators: r.indicators.map(i => ({ id: i.id, score: i.score, value: i.value })), score: r.score, outlook: r.outlook };
const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canon(subset)));
console.log([...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""), r.hash);
```

---

## 17. Mencatat dan memverifikasi di Solana devnet

**Mencatat**

1. Pasang ekstensi dompet Solana (Phantom, Solflare, Backpack, Coinbase Wallet, atau Trust Wallet) dan pindahkan ke **devnet** (di Phantom: Settings → Developer settings → Testnet mode → Solana devnet).
2. Pastikan dompet punya sedikit SOL devnet. Satu transaksi memo berbiaya 5.000 lamport (0,000005 SOL).
3. Jalankan analisis. Di laporan, klik **Download report JSON** dan simpan filenya.
4. Klik **Record on Solana devnet**, pilih dompet, setujui koneksi dan transaksinya.
5. Halaman menampilkan signature transaksi dan tautan ke Solana Explorer (devnet). Memonya berbunyi `keelscore:v1:<id>:<skor>:<peringkat>:<hash>`.

**Memverifikasi (siapa pun bisa)**

1. Buka `/verify`.
2. Tempel signature transaksi dan pilih file JSON laporan.
3. Tekan **Verify**. Halaman membaca memo dari devnet, menghitung ulang hash dari file di browser Anda, lalu membandingkan:
   - **Cocok**: laporan persis sama dengan yang dicatat saat itu.
   - **Tidak cocok**: file diubah setelah dicatat, atau milik transaksi lain.

**Baris perintah (untuk developer)**

`scripts/record-devnet.ts` menjalankan alur yang sama dari terminal dengan file keypair devnet lokal: memanggil `/api/analyze`, memeriksa hash, menyimpan laporan, mengirim memo, membacanya kembali, dan membandingkan.

```bash
npx tsx scripts/record-devnet.ts --query bonk --keypair ~/.config/solana/devnet.json --api http://localhost:3000 --out report-bonk.json
```

Skrip ini tidak pernah meminta airdrop; isi keypair dengan dana sendiri.

---

## 18. Dasar ilmiah

Setiap indikator didasari riset terbitan. Sitasi diperiksa pada 2026-12-08 terhadap Crossref, arXiv, USENIX, dan dokumentasi Solana Program Library. Teks lengkap: [docs/02-scientific-basis.md](02-scientific-basis.md).

| Indikator | Rujukan | Yang didukung |
|---|---|---|
| D1a likuiditas | Amihud, Y. (2002). Illiquidity and stock returns. *Journal of Financial Markets*, 5(1), 31–56. doi:10.1016/S1386-4181(01)00024-6 | Aset tidak likuid lebih berisiko; cadangan pool mengukur seberapa banyak yang bisa diperdagangkan tanpa menggeser harga |
| D1b turnover | Cong, L. W., Li, X., Tang, K., & Yang, Y. (2023). Crypto Wash Trading. *Management Science*, 69(11), 6427–6454. doi:10.1287/mnsc.2021.02709 | Volume palsu berskala besar; turnover sangat tinggi adalah peringatan, mendekati nol berarti pasar mati |
| D1c perhatian, D3a momentum | Liu & Tsyvinski (2021), *Review of Financial Studies* 34(6), 2689–2727, doi:10.1093/rfs/hhaa113; Liu, Tsyvinski & Wu (2022), *Journal of Finance* 77(2), 1133–1177, doi:10.1111/jofi.13119 | Imbal hasil kripto terkait momentum dan perhatian investor |
| D2a, D2b authority | Solana Program Library, dokumentasi Token Program, https://spl.solana.com/token | Mint authority bisa membuat suplai; freeze authority bisa membekukan akun |
| D2c konsentrasi, D3c umur | Cernera dkk. (2023), USENIX Security 23, 3349–3366; Xia dkk. (2021), POMACS 5(3), 1–26, doi:10.1145/3491051 | Token penipuan cenderung muda dan terkonsentrasi (diteliti di Ethereum, BNB Chain, dan Uniswap; dipakai di sini untuk pola umumnya) |
| D2d skor kepercayaan | `gt_score` GeckoTerminal | Sinyal penyedia data saja; tanpa makalah |
| D3b dilusi | Loughran & Ritter (1995). The New Issues Puzzle. *Journal of Finance*, 50(1), 23–51. doi:10.1111/j.1540-6261.1995.tb05166.x | Analogi: unlock menambah suplai seperti penerbitan saham baru |
| Penilaian | Fishburn (1967), *Operations Research* 15(3), 537–542; Hwang & Yoon (1981), *Multiple Attribute Decision Making*, Springer | Simple Additive Weighting |
| Agen | Yao dkk. (2023), ReAct: Synergizing Reasoning and Acting in Language Models, ICLR 2023 | Loop bernalar, bertindak, mengamati |

---

## 19. Bukti: backtest dan hasil jujurnya

**Pertanyaan.** Apakah Keelscore yang lebih tinggi memprediksi imbal hasil yang lebih tinggi dalam 90 hari berikutnya?

**Jawaban.** Tidak. Aplikasi menyatakannya di `/proof`, dan README ini menyatakannya di sini.

**Metode**

- Universe: kategori CoinGecko `solana-ecosystem`, 250 teratas menurut kapitalisasi, menjadi 190 setelah stablecoin dan aset wrapped atau bridged dibuang.
- Hanya 3 dari 10 indikator yang bisa dibangun ulang untuk tanggal lampau dari riwayat CoinGecko: D1b turnover, D3a imbal hasil 30 hari dikurangi SOL, D3c lama riwayat. Sub-skor adalah rata-rata ketiganya.
- Statistik: korelasi peringkat Spearman (rho) antara sub-skor pada tanggal pembentukan dan imbal hasil 90 hari ke depan; nilai p dari uji permutasi 10.000 kali acak, seed tetap 20261208.
- Pembanding: momentum 30 hari saja.
- Tanggal utama ditetapkan sebelum dijalankan. Uji drawdown ditambahkan sesudahnya dan diberi label eksploratif.

**Uji utama: sub-skor vs imbal hasil 90 hari ke depan**

| Tanggal pembentukan | N | rho (rubrik) | p | rho (momentum 30 hari saja) | p |
|---|---|---|---|---|---|
| 2026-06-10 | 163 | −0,1019 | 0,197 | −0,2695 | 0,0004 |
| 2026-09-08 | 172 | −0,4394 | 0,0001 | −0,4532 | 0,0001 |

**Ketahanan (dua tanggal tambahan):** 2025-12-07 rho −0,1516 (p 0,0757); 2026-03-12 rho −0,2242 (p 0,003). Negatif di keempat tanggal.

**Eksploratif: sub-skor vs drawdown maksimum 90 hari**

| Tanggal pembentukan | N | rho (rubrik) | p | rho (momentum) | p |
|---|---|---|---|---|---|
| 2025-12-07 | 139 | −0,0318 | 0,7132 | 0,3873 | 0,0001 |
| 2026-03-12 | 157 | −0,3258 | 0,0001 | 0,103 | 0,2044 |
| 2026-06-10 | 163 | −0,1989 | 0,011 | 0,1731 | 0,0268 |
| 2026-09-08 | 172 | −0,4849 | 0,0001 | −0,3819 | 0,0001 |

**Artinya.** Bagian skor yang berasal dari data pasar tidak memprediksi harga, dan di sampel ini koin dengan sub-skor pasar lebih tinggi justru mengalami drawdown lebih dalam. Karena itulah Keelscore diposisikan sebagai peringkat **kesehatan dan keamanan**, bukan sinyal harga. Pemeriksaan keamanan di balik knockout (authority, konsentrasi pemegang, skor kepercayaan) tidak bisa dibangun ulang untuk tanggal lampau dari data CoinGecko, jadi belum teruji di sini; dasarnya adalah keadaan chain hari ini.

**Batasan.** Bias survivorship (koin mati keluar dari kategori), empat tanggal pembentukan, horizon 90 hari, 3 dari 10 indikator. Jalankan ulang dengan `npm run backtest`; angka lengkap di [docs/04-backtest.md](04-backtest.md) dan `/api/backtest`.

---

## 20. Analisis nyata 12 Desember 2026

Sembilan analisis terhadap CoinGecko API dan Solana mainnet RPC yang sesungguhnya, dicatat 12 Desember 2026 (UTC). Waktu total adalah satu kali bolak-balik HTTP di mesin lokal.

| Query | Koin | Mode | Agen | Skor | Peringkat | Knockout | Catatan bukti | Kalimat ditolak | Waktu total |
|---|---|---|---|---|---|---|---|---|---|
| `bonk` | Bonk | agentic | A1 A2 A3 | 80,0 | Healthy | tidak | 8 | 0 | 8,3 dtk |
| `jupiter-exchange-solana` | Jupiter | agentic | A1 A2 A3 | 80,0 | Healthy | tidak | 8 | 2 | 6,9 dtk |
| `ponke` | PONKE | agentic | A1 A2 A3 | 90,0 | Healthy | tidak | 8 | 1 | 7,0 dtk |
| `dogwifcoin` | dogwifhat | deterministic | tidak ada | 95,0 | Healthy | tidak | 8 | 0 | 1,4 dtk |
| `58QyXQ1U…dfUhZ` | AI Frontier | agentic | A1 A2 A3 | 35,0 | Risky | **ya** | 8 | 5 | 11,1 dtk |
| `A5uLjxNR…s5AaL` | Quantum Pepe | deterministic | tidak ada | 40,0 | Caution | tidak | 8 | 0 | 3,1 dtk |
| `HrXVHg2C…cETCH` | MOONCAT | agentic | A1 A2 A3 | 30,0 | Risky | tidak | 5 | 1 | 13,7 dtk |
| `HrXVHg2C…cETCH` | MOONCAT | partial | A1 | 30,0 | Risky | tidak | 5 | 0 | 2,7 dtk |
| `Hmonn6V5…78urPU` | Trump Accounts | partial | A1 A2 | 35,0 | Risky | tidak | 5 | 1 | 7,3 dtk |

**Nilai indikator per analisis**

| Koin | D1a | D1b | D1c | D2a | D2b | D2c | D2d | D3a | D3b | D3c |
|---|---|---|---|---|---|---|---|---|---|---|
| Bonk | $660,93 rb (50) | 0,0580 (100) | 209.892 (100) | dicabut (100) | dicabut (100) | 40,38% (50) | 54,5 (50) | −0,4 pp (50) | 1,00 (100) | 1.445 h (100) |
| Jupiter | $3,03 jt (100) | 0,0519 (100) | 139.039 (100) | dicabut (100) | dicabut (100) | 64,71% (0) | 89,6 (100) | +6,3 pp (100) | 0,48 (0) | 1.047 h (100) |
| PONKE | $1,09 jt (100) | 0,5226 (100) | 147.705 (100) | dibakar `1111…1111` (100) | dicabut (100) | 50,29% (0) | 80,3 (100) | +20,9 pp (100) | 1,00 (100) | 1.085 h (100) |
| dogwifhat | $3,41 jt (100) | 0,1823 (100) | 118.955 (100) | dicabut (100) | dicabut (100) | 44,88% (50) | 84,0 (100) | +3,5 pp (100) | 1,00 (100) | 1.096 h (100) |
| AI Frontier | $130,45 rb (50) | 15,9263 (0) | 12 (0) | **aktif `Gvu8…fZSk` (0)** | dicabut (100) | 71,02% (0) | 71,9 (100) | t/a (0) | 1,00 (100) | 21 h (0) |
| Quantum Pepe | $138,46 rb (50) | t/a (0) | 31 (0) | dicabut (100) | dicabut (100) | 30,31% (50) | 73,1 (100) | t/a (0) | 0,00 (0) | 2 h (0) |
| MOONCAT | $68,01 rb (0) | t/a (0) | t/a (0) | dicabut (100) | dicabut (100) | 34,60% (50) | 58,4 (50) | t/a (0) | t/a (0) | t/a (0) |
| Trump Accounts | $76,41 rb (0) | t/a (0) | t/a (0) | dicabut (100) | dicabut (100) | 26,80% (100) | 63,2 (50) | t/a (0) | t/a (0) | t/a (0) |

(t/a = data tidak tersedia; h = hari)

Yang terlihat dari analisis ini:

- **Skor sama, alasan berbeda.** Bonk dan Jupiter sama-sama 80,0, tetapi Jupiter kehilangan nilai di konsentrasi pemegang (64,71%) dan dilusi (kapitalisasi / FDV 0,48), sedangkan Bonk kehilangan nilai di likuiditas, konsentrasi, skor kepercayaan, dan momentum.
- **Authority yang dibakar dihitung dicabut.** Mint authority PONKE menunjuk alamat "burn" sistem yang tidak bisa ditandatangani siapa pun.
- **Knockout yang menentukan.** AI Frontier Risky karena satu kolom onchain, apa pun rata-ratanya.
- **Data hilang mengurangi nilai.** Token baru tanpa halaman koin di CoinGecko (MOONCAT, Trump Accounts) dinilai dari data onchain saja dan tidak bisa mencapai Healthy.
- **Mode tidak mengubah skor.** MOONCAT bernilai 30,0 baik di mode agentic maupun partial.
- **Gerbang bekerja terbuka.** Lima kalimat ditolak pada analisis AI Frontier, dan semuanya tercantum di laporan.

---

## 21. Bahasa, tema, dan aksesibilitas

**204 bahasa.** Bahasa Inggris (bawaan dan teks acuan) dan Bahasa Indonesia ditulis tangan. 202 bahasa lain diterjemahkan mesin dengan `scripts/translate.mts` dan diberi tanda "machine translated" di pemilih bahasa. Kunci yang hilang atau gagal validasi jatuh kembali ke bahasa Inggris, jadi antarmuka tidak pernah kosong. Arab, Ibrani, Persia, Urdu, dan aksara kanan-ke-kiri lain membalik arah halaman.

**Terbuka dalam bahasa Anda.** Pada kunjungan pertama, `middleware.ts` memilih bahasa dari negara pengunjung (header negara IP dari platform hosting), lalu dari `Accept-Language` browser, lalu bahasa Inggris. Pilihan manual di pemilih bahasa diingat dan selalu menang. Tautan dengan `?lang=xx` juga berlaku.

**Pergantian cepat.** Kamus bahasa mulai diunduh oleh skrip kecil sebelum halaman digambar, sehingga teks terjemahan muncul bersama tampilan pertama.

**Terang dan gelap.** Tombol di header; kunjungan pertama mengikuti pengaturan sistem. Pilihan diterapkan sebelum halaman digambar, jadi tidak ada kedipan.

**Aksesibilitas.** Semua kontrol bisa dijangkau keyboard dengan cincin fokus yang terlihat, label `aria` pada tombol ikon, pemilih bahasa bisa dicari dengan nama Inggris, nama asli, atau kode, dan gerak dikurangi bila sistem memintanya.

| Tema gelap | Laporan | Ponsel |
|---|---|---|
| ![Gelap](screenshots/home-dark.png) | ![Laporan](screenshots/report.png) | ![Ponsel](screenshots/mobile.png) |

---

## 22. Tes

```bash
npm run type-check   # TypeScript strict, tanpa output
npm test             # 35 unit test, tanpa jaringan
```

| File | Yang diuji |
|---|---|
| `tests/rubric.test.ts` | Sepuluh indikator dengan ambang bahasa Inggris dan Indonesia, nilai batas tiap pemeriksaan, aturan authority, kelas peringkat |
| `tests/gate.test.ts` | Pengambilan angka ($, %, K/M/B, koma), id bukti dan id indikator diabaikan, angka diterima pada presisi tertulis, nilai `E-calc`, angka yang tidak ada di bukti ditolak, perapian angka |
| `tests/hash.test.ts` | Vektor uji SHA-256, urutan kunci JSON kanonik di semua tingkat, hash deterministik yang mengabaikan kolom di luar hash, hash berubah bila skor berubah |
| `tests/pipeline.test.ts` | Deteksi mint, resolusi query (mint, id persis, pencarian, koin tanpa mint Solana), cache 60 detik, laporan deterministik lengkap dan hash, knockout, authority dibakar, koin non-Solana, stablecoin di luar cakupan, query tidak dikenal |
| `tests/live-smoke.ts` | Opsional: satu analisis langsung ke server yang sedang jalan (`node scripts/launch.mjs check`) |

Hasil lokal terakhir: type-check lulus, **35 lulus, 0 gagal**, build produksi lulus.

---

## 23. Struktur proyek

```
keelscore/
├─ app/
│  ├─ page.tsx               beranda: hero, contoh, kartu contoh, alur agen, simulator rubrik
│  ├─ analyze/               halaman laporan (AnalyzeClient.tsx)
│  ├─ method/                rubrik, rumus, sitasi
│  ├─ proof/                 hasil backtest
│  ├─ verify/                verifikasi memo devnet + hash
│  ├─ api/analyze|backtest|example|version/route.ts
│  └─ layout.tsx             skrip awal: tema dan bahasa sebelum halaman digambar
├─ components/               header, pemilih bahasa, bagian laporan, panel bukti, daftar dompet
├─ lib/
│  ├─ rubric.ts              ambang, penilaian, kelas (satu-satunya tempat skor dibuat)
│  ├─ hash.ts                JSON kanonik + SHA-256 (server dan browser)
│  ├─ record.ts              deteksi dompet, transaksi memo, pembacaan ulang devnet
│  ├─ i18n.ts, languages.ts  kamus dan daftar 204 bahasa
│  └─ engine/                pipeline, agen, data, gerbang, format, contoh langsung
├─ middleware.ts             bahasa kunjungan pertama dari negara / Accept-Language
├─ scripts/                  launch.mjs, backtest.mjs, translate.mts, record-devnet.ts
├─ tests/                    unit test dan fixture
├─ data/                     backtest-latest.json, contoh laporan
├─ public/i18n/              202 kamus terjemahan mesin
├─ public/wallets/           ikon dompet resmi (Apache-2.0, lihat NOTICE.md)
├─ docs/                     arsitektur, dasar ilmiah, rubrik, backtest, tangkapan layar
└─ Keelscore.cmd             peluncur sekali klik untuk Windows
```

---

## 24. Deploy

Keelscore adalah aplikasi Next.js 14 standar dan berjalan di host Node mana pun.

**Vercel**

```bash
npm i -g vercel
vercel link
vercel env add COINGECKO_API_KEY production
vercel env add GEMINI_API_KEY production      # opsional
vercel --prod
```

Route analisis memasang `maxDuration = 60`; biarkan batas waktu fungsi 60 detik atau lebih. Header negara IP untuk bahasa kunjungan pertama disediakan Vercel secara otomatis.

**Server Node biasa**

```bash
npm ci && npm run build
PORT=3000 npm start
```

Pasang di belakang reverse proxy dengan HTTPS. Tidak perlu database atau disk permanen.

---

## 25. Mengatasi masalah

| Gejala | Penyebab | Solusi |
|---|---|---|
| `Analysis failed: CoinGecko 401` | Key kosong atau salah | Periksa `COINGECKO_API_KEY` di `.env.local`, jalankan ulang server |
| `Analysis failed: CoinGecko 429` | Batas laju | Tunggu satu menit; cache 60 detik membantu untuk pengulangan |
| 404 "not found" | Tidak ada koin CoinGecko maupun mint Solana yang cocok | Pakai id CoinGecko (dari URL koin) atau tempel alamat mint |
| Laporan menulis `mode: deterministic` | Tanpa `GEMINI_API_KEY`, Gemini error, atau anggaran waktu habis | Wajar; skornya sama. Tambahkan key untuk teks tulisan agen |
| Pemeriksaan mint menulis "data not available" | RPC mainnet publik dibatasi | Isi `SOLANA_RPC_URL` dengan RPC pribadi |
| `Error: listen EADDRINUSE :3000` | Port terpakai | Hentikan proses lain atau jalankan `npx next start -p 3001` |
| Tombol dompet menulis "Not installed" | Tidak ada dompet tersuntik | Pasang ekstensi dompet lalu muat ulang |
| Pencatatan gagal "insufficient funds" | Dompet tidak punya SOL devnet | Isi dompet di devnet; aplikasi tidak pernah airdrop |
| Verifikasi menulis tidak cocok | File diubah, atau dari transaksi lain | Pakai JSON persis yang diunduh sebelum mencatat |
| Halaman tetap bahasa Inggris di negara lain | Pilihan manual tersimpan sebelumnya | Pilih bahasa di header, atau buka dengan `?lang=xx` |
| Build gagal di Node 16 | Node terlalu lama | Pasang Node 18 atau lebih baru |

---

## 26. Tanya jawab

**Apakah ini saran investasi?** Bukan. Keelscore menggambarkan kondisi token saat ini dari data publik. Keelscore tidak menyuruh membeli, menjual, atau menahan.

**Apakah Healthy berarti harganya akan naik?** Tidak. Backtest menunjukkan skor tidak memprediksi harga. Healthy berarti risiko yang diperiksa rendah hari ini.

**Mengapa koin dengan rata-rata tinggi tetap bisa Risky?** Karena mint authority atau freeze authority yang aktif adalah knockout. Satu kunci bisa menghapus semua kelebihan lain.

**Apakah agen AI yang menentukan skor?** Tidak. Kode menghitung setiap skor dari ambang tetap. Agen mengambil data dan menulis penjelasan, dan gerbang angka membuang kalimat yang tidak didukung bukti.

**Apa yang terjadi tanpa key Gemini?** Aplikasi menjalankan pipeline yang sama secara deterministik dengan skor yang sama dan teks dari template.

**Mengapa mencatat di devnet, bukan mainnet?** Catatan ini bukti keberadaan, bukan pembayaran. Devnet gratis dipakai dan membuat demo aman. Format memonya berlaku sama di mainnet.

**Bisakah memeriksa token yang tidak ada di CoinGecko?** Sebagian. Kalau CoinGecko punya data onchain untuk mint itu, Keelscore menilai yang bisa dinilai; pemeriksaan yang tidak ada bernilai 0 beserta alasannya.

**Mengapa stablecoin dikecualikan?** Risikonya ada di cadangan dan penebusan, yang tidak diukur pemeriksaan ini.

**Bisakah ambangnya diubah?** Bisa, di `lib/rubric.ts`. Jalankan `npm test` setelahnya; tes rubrik mengunci setiap batas.

**Bagaimana menyebut sumber datanya?** "Powered by CoinGecko API", tertaut ke https://www.coingecko.com/en/api. Aplikasi menampilkannya di setiap laporan.

---

## 27. Keamanan dan privasi

- Key CoinGecko dan Gemini tetap di server. Tidak pernah dikirim ke browser, tidak pernah dicatat di log, dan dihapus dari setiap path endpoint yang disimpan sebagai bukti.
- `.env.local` tidak masuk git. `.env.example` tidak berisi nilai apa pun.
- Keelscore tidak punya akun, tidak memakai cookie selain preferensi bahasa (`ks-geo`, satu hari), dan tidak menyimpan apa pun di server.
- Alur dompet hanya meminta koneksi dan satu tanda tangan transaksi memo. Aplikasi tidak pernah meminta seed phrase, tidak pernah meminta persetujuan token, dan tidak pernah memindahkan dana.
- Deteksi dompet hanya membaca objek provider yang disuntikkan; tidak ada yang dikirim ke server mana pun.

---

## 28. Batasan dan risiko

- **Skor tidak memprediksi harga.** Diterbitkan, diuji, dan dinyatakan di aplikasi.
- **Backtest hanya mencakup 3 dari 10 indikator** pada empat tanggal pembentukan dan mengandung bias survivorship.
- **Data bisa hilang atau keliru.** CoinGecko dan pengindeks onchain bisa terlambat. Data yang hilang bernilai 0 dan alasannya ditampilkan. Untuk authority, data chain mengalahkan CoinGecko.
- **Porsi pemegang bisa menyesatkan.** Porsi 10 teratas ikut menghitung dompet pool dan bursa sebagai pemegang.
- **Authority yang dicabut bukan jaminan aman.** Token tetap bisa dijatuhkan pemegang besar, atau punya transfer hook berbahaya di Token-2022.
- **Terjemahan mesin bisa kurang tepat.** Bahasa Inggris adalah teks acuan.
- **Devnet tidak permanen.** Devnet bisa di-reset; untuk catatan permanen, memo yang sama bisa dikirim di mainnet.

---

## 29. Catatan perubahan

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.1.0 | 2026-12-13 | Versi publik pertama: rubrik dan knockout, data CoinGecko dan Solana, tiga agen dengan gerbang masukan dan gerbang angka, panel bukti dan jejak agen, hash laporan, pencatatan devnet dan `/verify`, backtest dan `/proof`, `/method`, 204 bahasa dengan bahasa kunjungan pertama dari negara, tema terang dan gelap, peluncur sekali klik, video demo |
| 0.1.1 | 2026-12-13 | Halaman `/analyze` tanpa query kini berisi kolom pencarian dan contoh; judul hero tanpa kata miring berwarna; latar grid hiasan, gradien, dan blur pada animasi dihapus; huruf isi memakai huruf sistem |

Keelscore dimulai pada 2026-12-08; semua isi repositori ini dibangun sejak tanggal itu.

---

## 30. Atribusi, lisensi, dan kredit

- **Data by [CoinGecko](https://www.coingecko.com/en/api).** Ditampilkan di setiap laporan dan footer halaman.
- **Solana** mainnet RPC (hanya baca) dan devnet dengan program SPL Memo.
- Ikon dompet dari paket Solana Wallet Adapter, Apache-2.0; lihat `public/wallets/NOTICE.md`.
- Huruf dan pustaka: Next.js, React, Tailwind CSS, `@solana/web3.js` dengan lisensinya masing-masing.
- Musik video demo dibuat dengan Lyria; narasi dibuat dengan Gemini text-to-speech.
- Keelscore dirilis dengan **Lisensi MIT**, lihat [LICENSE](LICENSE).

**Bukan saran investasi.** Keelscore adalah alat informasi.

---

## 31. Lampiran: respons API nyata lengkap

Respons `POST /api/analyze` yang tidak diubah dari 12 Desember 2026, termasuk semua catatan bukti dan jejak agen lengkap. Key API tidak pernah muncul di dalamnya: path endpoint disimpan tanpa key.

### Bonk (`bonk`): Healthy 80.0

HTTP 200, waktu total 8.3 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "bonk",
  "asOf": "2026-12-12T14:52:48.950Z",
  "coin": {
    "coinId": "bonk",
    "mint": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
    "name": "Bonk",
    "symbol": "BONK",
    "image": "https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg?1696527587",
    "categories": [
      "BNB Chain Ecosystem",
      "Solana Ecosystem",
      "Polygon Ecosystem",
      "Meme",
      "Arbitrum Ecosystem",
      "Ethereum Ecosystem",
      "Aptos Ecosystem",
      "Dog-Themed",
      "Solana Meme",
      "Neon Ecosystem",
      "GMCI Meme Index",
      "GMCI Index",
      "Made in USA",
      "Unichain Ecosystem",
      "Coinbase 50 Index",
      "4chan-Themed"
    ],
    "priceUsd": 0.0000019,
    "marketCapUsd": 166980893
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 660933.7169,
      "display": "$660.93K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $660.93K, meeting the threshold for a score of 50 since it is at least $100,000 but below $1,000,000 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.05797064458147316,
      "display": "0.0580",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover is 0.058, placing it within the healthy 0.01 to 1.0 range for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 209892,
      "display": "209,892",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention reaches 209,892 watchlist users, satisfying the requirement of at least 100,000 for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority is successfully revoked, earning the maximum score of 100 (E2, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority is successfully revoked, earning the maximum score of 100 (E2, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 40.382,
      "display": "40.38%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 40.38%, which falls in the range of 30% to 50% for a score of 50 (E4, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 54.51208441558442,
      "display": "54.5",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 54.5, achieving a score of 50 as it is at or above 40 (E4, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": -0.3870101743647787,
      "display": "-0.4 pp",
      "score": 50,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 50)",
      "evidenceIds": [
        "E5",
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is -0.4 pp, scoring 50 for falling within the -20 pp to 0 range (E5, E3, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap to FDV ratio is 1.00, meeting the criteria of at least 0.8 for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1445,
      "display": "1,445 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Price history spans 1,445 days, easily surpassing the 365-day threshold for a score of 100 (E5, E-calc)."
    }
  ],
  "score": 80,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "Bonk has a market capitalization of $166,980,893, placing it tenth among the 20 peers evaluated in the Meme category.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "The coin's market cap to fully diluted valuation ratio is 1, indicating that all tokens are currently circulating.",
      "evidenceIds": [
        "E1"
      ]
    },
    {
      "text": "Over the trailing 30 days, Bonk recorded a price return of -27.52%, compared to a peer median return of -27.09%.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Bonk has a history of 1445 days and achieves an overall health and safety score of 80.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders concentration for Bonk is 40.38% of the supply.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The strongest case against this health and safety rating points to moderate liquidity depth of $660.93K and a top-10 holder concentration of 40.38%, which reflect potential vulnerability to sudden market shifts and whale dominance despite authority revocations and established trading history (E6, E4, E-calc). Furthermore, a GeckoTerminal trust score of 54.5 indicates that market quality metrics across decentralized exchanges are only mediocre rather than pristine (E4, E-calc).",
  "selfChecks": [
    "Verify mint and freeze authority revocation status directly on a Solana block explorer using the mint address DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263.",
    "Check current liquidity depth and pool reserves on GeckoTerminal to confirm the recorded $660.93K figure.",
    "Examine the top holder distribution list on a block explorer to validate whether the top-10 concentration is approximately 40.38%.",
    "Review the token unlock schedule and total supply metrics to verify that the market cap to FDV ratio remains at 1.00."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/bonk",
      "fetchedAt": "2026-12-12T14:52:49.404Z",
      "data": {
        "id": "bonk",
        "symbol": "bonk",
        "name": "Bonk",
        "image": "https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg?1696527587",
        "categories": [
          "BNB Chain Ecosystem",
          "Solana Ecosystem",
          "Polygon Ecosystem",
          "Meme",
          "Arbitrum Ecosystem",
          "Ethereum Ecosystem",
          "Aptos Ecosystem",
          "Dog-Themed",
          "Solana Meme",
          "Neon Ecosystem",
          "GMCI Meme Index",
          "GMCI Index",
          "Made in USA",
          "Unichain Ecosystem",
          "Coinbase 50 Index",
          "4chan-Themed"
        ],
        "platforms": {
          "solana": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
          "neon-evm": "0xd4b6520f7fb78e1ee75639f3376c581a71bcdb0e",
          "ethereum": "0x1151cb3d861920e07a38e03eead12c32178567f6",
          "unichain": "0xbbe97f3522101e5b6976cbf77376047097ba837f",
          "polygon-pos": "0xe5b49820e5a1063f6f4ddf851327b5e8b2301048",
          "binance-smart-chain": "0xa697e272a73744b343528c3bc4702f2565b2f422",
          "arbitrum-one": "0x09199d9a5f4448d0848e4395d065e1ad9c4a1f74",
          "aptos": "0x2a90fae71afc7460ee42b20ee49a9c9b29272905ad71fef92fbd8b3905a24b56"
        },
        "watchlist_portfolio_users": 209892,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.0000019,
          "market_cap_usd": 166980893,
          "fully_diluted_valuation_usd": 166980893,
          "total_volume_usd": 9679990,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -27.51579
        }
      }
    },
    {
      "id": "E2",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263, jsonParsed)",
      "fetchedAt": "2026-12-12T14:52:51.119Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "8799425366528610758",
        "decimals": 5,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E3",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:51.268Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info",
      "fetchedAt": "2026-12-12T14:52:51.339Z",
      "data": {
        "address": "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
        "name": "Bonk",
        "symbol": "Bonk",
        "coingecko_coin_id": "bonk",
        "gt_score": 54.51208441558442,
        "gt_score_details": {
          "pool": 62.857,
          "transaction": 64,
          "creation": 100,
          "info": 100,
          "holders": 68.75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 1015316,
          "distribution_percentage": {
            "top_10": "40.382",
            "11_20": "9.804",
            "21_40": "11.6299",
            "rest": "38.1841"
          },
          "last_updated": "2026-12-12T14:43:07Z"
        },
        "categories": [
          "Bonk Flippers",
          "Charms Character"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/bonk/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:51.382Z",
      "data": {
        "length": 1446,
        "first": [
          1672272000000,
          1.250801647996199e-7
        ],
        "at30": [
          1794441600000,
          0.0000027337694185586028
        ],
        "last": [
          1797087100000,
          0.000001899609388979829
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools",
      "fetchedAt": "2026-12-12T14:52:51.490Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 183199.3206,
            "pool_created_at": "2026-05-01T00:00:04Z"
          },
          {
            "address": "31p1hptjhFo6ZD8oBqkfutNXQKGGPyi7YcEAfsyKW777",
            "name": "Bonk / USDC",
            "dex": "meteora",
            "reserve_in_usd": 146991.0402,
            "pool_created_at": "2026-05-01T01:08:20Z"
          },
          {
            "address": "5Dp922oSaj9rdLHTxZzq1B7QV7KmwY7U7K1JNCRhc45J",
            "name": "Bonk / USDC",
            "dex": "zerofi",
            "reserve_in_usd": 57445.7428,
            "pool_created_at": "2026-06-16T19:28:58Z"
          },
          {
            "address": "3ne4mWqdYuNiYrYZC9TrA3FcfuFdErghH97vNPbjicr1",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 45557.5258,
            "pool_created_at": "2023-07-05T14:33:04Z"
          },
          {
            "address": "6oFWm7KPLfxnwMb3z5xwBoXNSPP3JJyirAPqPSiVcnsp",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3934.535,
            "pool_created_at": "2024-05-10T09:34:00Z"
          },
          {
            "address": "AtcGozT6i1GR3wJAjVwRwmt7qbHqZrBUqKs2DcMAKoVe",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 16735.9758,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BqnpCdDLPV2pFdAaLnVidmn3G93RP2p5oRdGEY2sJGez",
            "name": "Bonk / SOL",
            "dex": "orca",
            "reserve_in_usd": 78644.0517,
            "pool_created_at": "2023-07-05T14:39:01Z"
          },
          {
            "address": "GtKKKs3yaPdHbQd2aZS4SfWhy8zQ988BJGnKNndLxYsN",
            "name": "Bonk / SOL 0.25%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 18878.4212,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "8QaXeHBrShJTdtN1rWCccBxpSVvKksQ2PCu5nufb2zbk",
            "name": "Bonk / USDC",
            "dex": "orca",
            "reserve_in_usd": 29999.966,
            "pool_created_at": "2023-07-05T14:33:05Z"
          },
          {
            "address": "G7mw1d83ismcQJKkzt62Ug4noXCjVhu3eV7U5EMgge6Z",
            "name": "Bonk / USDC",
            "dex": "raydium",
            "reserve_in_usd": 19005.7863,
            "pool_created_at": "2023-01-05T08:16:55Z"
          },
          {
            "address": "9ucgk73G6sxrLv1eRZ6AwDSzxhb9FMXSdecihFzDfZ8W",
            "name": "memecoin / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2110.4549,
            "pool_created_at": "2026-12-11T18:07:08Z"
          },
          {
            "address": "J5oeFQS11fWvZiqYPmx5oZGhcwMThe5dgcZ5GTM7kY9m",
            "name": "Runner / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2094.5519,
            "pool_created_at": "2026-12-11T22:29:01Z"
          },
          {
            "address": "7eexH14UjhNxJe6zTT3f1Vb1E8iACsBMVaWheDEmxdT2",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 4987.8654,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "278P6iwdEeX5tUFMGxmi2tii3EAho4iHzfiroKLKCQKj",
            "name": "Bonk / SOL",
            "dex": "meteora",
            "reserve_in_usd": 12334.5544,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "HVNwzt7Pxfu76KHCMQPTLuTCLTm6WnQ1esLv4eizseSv",
            "name": "Bonk / SOL",
            "dex": "raydium",
            "reserve_in_usd": 10645.3462,
            "pool_created_at": "2023-01-05T08:27:43Z"
          },
          {
            "address": "FLjduG53HF2T9WuJLsZuwJKAVm8Gs91h3NqkGb1dy6gi",
            "name": "Bonnie / Bonk",
            "dex": "raydium",
            "reserve_in_usd": 7636.2872,
            "pool_created_at": "2026-10-20T14:45:03Z"
          },
          {
            "address": "EzvKzLZdquFeFYV6vQovKpaDnQAubwaFCh58QuYvwYnH",
            "name": "PSYDUCK / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 2172.2503,
            "pool_created_at": "2026-12-11T17:13:37Z"
          },
          {
            "address": "N4xy6PT672fPyA969nQy7jTQ17AsMZ1jrbgm8ZvRKYK",
            "name": "Bonk / USDC",
            "dex": "meteora",
            "reserve_in_usd": 5990.9935,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "9gmjKZ6cmMyBVa7ZfzGNEgf62K1B9G46yTY8ysBbuAHw",
            "name": "山羊 / Bonk",
            "dex": "letsbonk-fun",
            "reserve_in_usd": 1633.971,
            "pool_created_at": "2026-12-11T18:35:01Z"
          },
          {
            "address": "2Sra9Xw28W25LecbFhHzV4nP2BoWx7G1mqyMJPnJHFF5",
            "name": "BOP / Bonk",
            "dex": "raydium",
            "reserve_in_usd": 10935.0767,
            "pool_created_at": "2026-09-22T05:28:12Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:52:52.139Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 660933.7169,
        "turnover": 0.05797064458147316,
        "watchlist_users": 209892,
        "top10_pct": 40.382,
        "gt_score": 54.51208441558442,
        "return_30d_pct": -30.513181686646785,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": -0.3870101743647787,
        "mc_fdv": 1,
        "history_days": 1445,
        "score": 80,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 130020083.5,
        "peer_median_return_30d_pct": -27.09365,
        "coin_rank_in_category": 10
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:52:53.314Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": 10,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "dogwifcoin",
            "symbol": "wif",
            "market_cap": 113701593,
            "price_change_percentage_30d": -25.3666
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          },
          {
            "id": "fartcoin",
            "symbol": "fartcoin",
            "market_cap": 54794959,
            "price_change_percentage_30d": -50.2717
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=bonk",
      "evidenceId": "E1",
      "ok": true,
      "ms": 454
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id bonk",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1402,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      "evidenceId": "E2",
      "ok": true,
      "ms": 286
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E3",
      "ok": true,
      "ms": 462
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      "evidenceId": "E4",
      "ok": true,
      "ms": 518
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=bonk points=1446",
      "evidenceId": "E5",
      "ok": true,
      "ms": 565
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 666
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 649,
      "detail": "gemini-3.5-flash-lite · answer (60 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 80, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 549,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 626
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1105,
      "detail": "gemini-3.5-flash-lite · answer (851 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2310,
      "detail": "gemini-3.5-flash-lite · answer (2281 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (4 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (5 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    }
  ],
  "hash": "d756f7de797af00388d8e1ed9040b1e82927920d1a0d1bf4a275b7567198f84d",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 7782
}
```

</details>

### AI Frontier (`58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ`): Risky, knockout

HTTP 200, waktu total 11.1 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
  "asOf": "2026-12-12T09:51:03.168Z",
  "coin": {
    "coinId": "ai-frontier",
    "mint": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
    "name": "AI Frontier",
    "symbol": "FRONTIER",
    "image": "missing_small.png",
    "categories": [
      "Decentralized Finance (DeFi)",
      "Solana Ecosystem"
    ],
    "priceUsd": 0.829682,
    "marketCapUsd": 200989
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 130447.1444,
      "display": "$130.45K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "The pool reserves stand at $130,447.1444, meeting the $100,000 threshold for a score of 50 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 15.926254670653618,
      "display": "15.9263",
      "score": 0,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover (24h volume / market cap) is 15.9263, which scores 0 under the rule \"100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading)\" (E2, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 12,
      "display": "12",
      "score": 0,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has only 12 watchlist users, failing to reach the minimum 10,000 user threshold for a non-zero score (E2, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk",
      "display": "set (Gvu8…fZSk)",
      "score": 0,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 0)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "knockout": true,
      "reason": "Mint authority is active and assigned to Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk, triggering an immediate knockout (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority has been revoked, satisfying the safety requirement for a full score of 100 (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 71.0232,
      "display": "71.02%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The top 10 holders control 71.0232% of the token supply, exceeding the 50% threshold and scoring 0 (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 71.94805194805195,
      "display": "71.9",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 71.9, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E5",
        "E4"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The market cap to fully diluted valuation ratio is 1, earning a full score of 100 (E2, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 21,
      "display": "21 days",
      "score": 0,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has only 21 days of recorded price history, which falls below the 90-day minimum requirement for a higher score (E5, E-calc)."
    }
  ],
  "score": 35,
  "outlook": "Risky",
  "knockout": true,
  "findings": [
    {
      "text": "AI Frontier has a market capitalization of $200989, which is significantly smaller than the peer median market capitalization of $1322793112.5 within the Decentralized Finance (DeFi) category.",
      "evidenceIds": [
        "E2",
        "E7"
      ]
    },
    {
      "text": "The token features a fully diluted valuation ratio of 1, reflecting that all tokens are currently in circulation.",
      "evidenceIds": [
        "E2",
        "E-calc"
      ]
    },
    {
      "text": "The project maintains liquidity of $130447.1444 and has a relatively short operating history of 21 days.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "Top holders control 71.0232% of the token supply, indicating concentration among the largest wallets.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The rating is Risky because an authority is still set, but an authority holder can be a multisig or a team that never uses it; the other indicators (D2b freeze authority revoked, D2d geckoterminal trust score, D3b market cap / fdv) show what the market thinks apart from that risk.",
  "selfChecks": [
    "Check Solscan to confirm if mint authority Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk is still active for mint 58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
    "Verify total pool liquidity of $130,447.1444 directly on GeckoTerminal",
    "Inspect the top 10 holder wallets on Solscan to verify if they hold 71.0232% of the supply"
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "AI Frontier demonstrates a high 24-hour trading turnover ratio of 15.926254670653618 based on daily trading volume of $3201002.",
      "why": "numbers not found in cited evidence: 15.926254670653618"
    },
    {
      "agent": "A3",
      "text": "The 24-hour turnover ratio is exceptionally high at 15.926254670653618, resulting in a score of 0 due to potential wash trading risks (E2, E-calc).",
      "why": "numbers not found in cited evidence: 15.926254670653618"
    },
    {
      "agent": "A3",
      "text": "GeckoTerminal assigned a trust score of 71.94805194805195, placing it above the 70 benchmark for a maximum score of 100 (E1, E-calc).",
      "why": "numbers not found in cited evidence: 71.94805194805195"
    },
    {
      "agent": "A3",
      "text": "Despite the token receiving a Risky rating due to an unrevoked mint authority (E3) and concentrated supply among the top 10 holders at 71.0232% (E1), it maintains decent liquidity depth of $130,447.1444 (E6) and a fully diluted valuation ratio of 1 (E2). Furthermore, it achieved a high GeckoTerminal trust score of 71.94805194805195 (E1) and has successfully revoked its freeze authority (E3).",
      "why": "numbers not found in cited evidence: 71.94805194805195"
    },
    {
      "agent": "A3",
      "text": "Confirm price volume and turnover ratio of 15.926254670653618 on GeckoTerminal",
      "why": "numbers not found in evidence: 15.926254670653618"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"yes\", Solana RPC reports Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/info",
      "fetchedAt": "2026-12-12T09:51:03.534Z",
      "data": {
        "address": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
        "name": "AI Frontier",
        "symbol": "FRONTIER",
        "coingecko_coin_id": "ai-frontier",
        "gt_score": 71.94805194805195,
        "gt_score_details": {
          "pool": 37.143,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 87.5
        },
        "mint_authority": "yes",
        "freeze_authority": "no",
        "holders": {
          "count": 11989,
          "distribution_percentage": {
            "top_10": "71.0232",
            "11_20": "10.6766",
            "21_40": "5.6846",
            "rest": "12.6156"
          },
          "last_updated": "2026-12-12T09:50:17Z"
        },
        "categories": [],
        "image_url": "missing_large.png"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/ai-frontier",
      "fetchedAt": "2026-12-12T09:51:03.843Z",
      "data": {
        "id": "ai-frontier",
        "symbol": "frontier",
        "name": "AI Frontier",
        "image": "missing_small.png",
        "categories": [
          "Decentralized Finance (DeFi)",
          "Solana Ecosystem"
        ],
        "platforms": {
          "solana": "58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ"
        },
        "watchlist_portfolio_users": 12,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.829682,
          "market_cap_usd": 200989,
          "fully_diluted_valuation_usd": 200989,
          "total_volume_usd": 3201002,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": null
        }
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:05.501Z",
      "data": {
        "mintAuthority": "Gvu8htuLei6NJWZbDXZdkW95Q68JBQCLFWZVgQcofZSk",
        "freezeAuthority": null,
        "supply": "250629168145",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:05.718Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/ai-frontier/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:05.783Z",
      "data": {
        "length": 22,
        "first": [
          1795305600000,
          0.7026266491030495
        ],
        "at30": null,
        "last": [
          1797068990000,
          0.8346650116608004
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ/pools",
      "fetchedAt": "2026-12-12T09:51:05.954Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "FCiJLAZd28MNbSFTCqkBR1iFWcngutemqePio8wqFE44",
            "name": "FRONTIER / SOL",
            "dex": "raydium-clmm",
            "reserve_in_usd": 68594.7094,
            "pool_created_at": "2026-10-15T18:26:00Z"
          },
          {
            "address": "2yAWrnLhNdUqm3bz2JRYY3CrY8jMoDdzxWf1EG2ZdcsV",
            "name": "FRONTIER / SOL",
            "dex": "meteora",
            "reserve_in_usd": 7953.2119,
            "pool_created_at": "2026-10-19T18:51:52Z"
          },
          {
            "address": "6UKnbDsSUSUVAHJ7JKVK1kUJW5TEQiu77HR6vrPb2NcX",
            "name": "FRONTIER / ASI",
            "dex": "raydium",
            "reserve_in_usd": 7504.1287,
            "pool_created_at": "2026-12-11T20:58:57Z"
          },
          {
            "address": "FPDXk73D1ZomL8PRirLs1QDwxABAfxvYdQCd43jykLvf",
            "name": "FRONTIER / CRYPTO",
            "dex": "raydium",
            "reserve_in_usd": 3396.406,
            "pool_created_at": "2026-12-11T23:48:48Z"
          },
          {
            "address": "G8GpTZhR8cWkt6BftCnRzK2Q75BuUWvj1gHPgqNaa1mn",
            "name": "FRONTIER / CI",
            "dex": "raydium",
            "reserve_in_usd": 4018.9185,
            "pool_created_at": "2026-12-11T23:54:23Z"
          },
          {
            "address": "5BjniLyJEyhpfLoqkCEghR2LZSt1yhgiifgsh3H16x7F",
            "name": "AGI / FRONTIER",
            "dex": "raydium",
            "reserve_in_usd": 2590.6386,
            "pool_created_at": "2026-12-12T00:31:23Z"
          },
          {
            "address": "DDZVpLkVsoPsDtw9MuurLNZi291iFaTP4BWewkamK6Pj",
            "name": "FRONTIER / Pizza",
            "dex": "raydium",
            "reserve_in_usd": 12453.1629,
            "pool_created_at": "2026-12-12T09:49:28Z"
          },
          {
            "address": "3JU2EtSR1aJrB8k6R1PgrsGbV7ZN8a2skxnpCRLYVisW",
            "name": "CI / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1776.418,
            "pool_created_at": "2026-12-11T23:53:57Z"
          },
          {
            "address": "A9DhXVHod1RDninBAkHkUQUFumW3D3TgVzmn7WA5BTs9",
            "name": "AICOIN / FRONTIER",
            "dex": "raydium",
            "reserve_in_usd": 2280.862,
            "pool_created_at": "2026-12-11T11:49:40Z"
          },
          {
            "address": "6hqAwEVmG49HtwmgSMtis5qyGQ9AnLcycU2HSKkV8n13",
            "name": "FRONTIER / ASI",
            "dex": "raydium",
            "reserve_in_usd": 2772.5572,
            "pool_created_at": "2026-12-12T00:34:33Z"
          },
          {
            "address": "FxogR84pJTjeRje6EL61XJeP2bGcmkRkEFfxjahcKirf",
            "name": "FRONTIER / CRYPTO",
            "dex": "raydium",
            "reserve_in_usd": 2679.2603,
            "pool_created_at": "2026-12-11T23:49:22Z"
          },
          {
            "address": "DNTVhebDLM4uYaanK2sVVAxPgniCMfgEr8R17cgzHRpz",
            "name": "AI / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 2018.0591,
            "pool_created_at": "2026-12-11T11:33:30Z"
          },
          {
            "address": "4xPRETmC5VDvbuYRJNUzqXoifGKVMuTLEBU5USRnZjzc",
            "name": "CI / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1934.2062,
            "pool_created_at": "2026-12-12T00:07:30Z"
          },
          {
            "address": "3qdQC9ak6AMhXR43D29rV3QNZdcZUVQf8HRWqRw2V88N",
            "name": "CRYPTO / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1681.5314,
            "pool_created_at": "2026-12-11T23:52:26Z"
          },
          {
            "address": "GmWv6sdumJEDDwMqkpeK32Kiwm3RsoXtts7wJBwZgziq",
            "name": "FRONTIER / SGI",
            "dex": "raydium",
            "reserve_in_usd": 2046.6144,
            "pool_created_at": "2026-12-12T00:32:41Z"
          },
          {
            "address": "7efeA7fK86rkgiSFHW5EJyeTz44qzntAZdrBjHko92jS",
            "name": "FRONTIER / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 95.6323,
            "pool_created_at": "2026-11-24T20:16:15Z"
          },
          {
            "address": "2aXQSbEYcB4zTfPvGUbCW2RSaSN4tgBTJ1prubzQ5u22",
            "name": "AICOIN / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1640.9449,
            "pool_created_at": "2026-12-12T00:13:23Z"
          },
          {
            "address": "E7StLTJL5vWVmsncZMHWCWdyXFuxWoGAsLqyFzxQ5oGP",
            "name": "CRYPTO / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1648.9398,
            "pool_created_at": "2026-12-11T23:49:02Z"
          },
          {
            "address": "BE4oxyHuXHTsvBAuWu9aQQTBsbZre7ASFjMF9DPCSFdQ",
            "name": "AGI / FRONTIER",
            "dex": "raydium-launchlab",
            "reserve_in_usd": 1662.7574,
            "pool_created_at": "2026-12-12T00:31:04Z"
          },
          {
            "address": "4YRaZ7edmWEW7KdVsce5dzeTYC7QnHjrXBRq3mSWHyK4",
            "name": "ENERGY / FRONTIER",
            "dex": "stonkfun",
            "reserve_in_usd": 1698.1854,
            "pool_created_at": "2026-12-12T00:18:50Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:06.723Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 130447.1444,
        "turnover": 15.926254670653618,
        "watchlist_users": 12,
        "top10_pct": 71.0232,
        "gt_score": 71.94805194805195,
        "mc_fdv": 1,
        "history_days": 21,
        "score": 35,
        "peer_category": "Decentralized Finance (DeFi)",
        "peer_count": 20,
        "peer_median_market_cap_usd": 1322793112.5,
        "peer_median_return_30d_pct": -28.3687,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=decentralized-finance-defi&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T09:51:08.548Z",
      "data": {
        "category_id": "decentralized-finance-defi",
        "category_name": "Decentralized Finance (DeFi)",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "hyperliquid",
            "symbol": "hype",
            "market_cap": 14255233915,
            "price_change_percentage_30d": -15.9187
          },
          {
            "id": "staked-ether",
            "symbol": "steth",
            "market_cap": 14092799391,
            "price_change_percentage_30d": -28.6331
          },
          {
            "id": "wrapped-steth",
            "symbol": "wsteth",
            "market_cap": 6831820115,
            "price_change_percentage_30d": -28.529
          },
          {
            "id": "chainlink",
            "symbol": "link",
            "market_cap": 5541766639,
            "price_change_percentage_30d": -28.2084
          },
          {
            "id": "dai",
            "symbol": "dai",
            "market_cap": 4200603205,
            "price_change_percentage_30d": 0.0047
          },
          {
            "id": "bitway",
            "symbol": "btw",
            "market_cap": 2882374409,
            "price_change_percentage_30d": 279.8733
          },
          {
            "id": "uniswap",
            "symbol": "uni",
            "market_cap": 2294699868,
            "price_change_percentage_30d": -38.2708
          },
          {
            "id": "spiko-amundi-overnight-swap-fund-eur",
            "symbol": "eursafo",
            "market_cap": 2250045801,
            "price_change_percentage_30d": -2.469
          },
          {
            "id": "ethena",
            "symbol": "ena",
            "market_cap": 1345688876,
            "price_change_percentage_30d": -29.5422
          },
          {
            "id": "aave",
            "symbol": "aave",
            "market_cap": 1340183363,
            "price_change_percentage_30d": -25.8658
          },
          {
            "id": "rain",
            "symbol": "rain",
            "market_cap": 1305402862,
            "price_change_percentage_30d": -51.2311
          },
          {
            "id": "just",
            "symbol": "jst",
            "market_cap": 1213100702,
            "price_change_percentage_30d": 3.9626
          },
          {
            "id": "ondo-finance",
            "symbol": "ondo",
            "market_cap": 1055858067,
            "price_change_percentage_30d": -38.6283
          },
          {
            "id": "aster-2",
            "symbol": "aster",
            "market_cap": 982212905,
            "price_change_percentage_30d": -40.9939
          },
          {
            "id": "sky",
            "symbol": "sky",
            "market_cap": 953066330,
            "price_change_percentage_30d": -28.5882
          },
          {
            "id": "morpho",
            "symbol": "morpho",
            "market_cap": 900755410,
            "price_change_percentage_30d": -36.1739
          },
          {
            "id": "pump-fun",
            "symbol": "pump",
            "market_cap": 807045735,
            "price_change_percentage_30d": -32.6319
          },
          {
            "id": "jupiter-exchange-solana",
            "symbol": "jup",
            "market_cap": 639503016,
            "price_change_percentage_30d": -23.3655
          },
          {
            "id": "syrupusdc",
            "symbol": "syrupusdc",
            "market_cap": 609499594,
            "price_change_percentage_30d": 0.4915
          },
          {
            "id": "jupiter-perpetuals-liquidity-provider-token",
            "symbol": "jlp",
            "market_cap": 575211267,
            "price_change_percentage_30d": -19.4959
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
      "evidenceId": "E1",
      "ok": true,
      "ms": 366
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=ai-frontier",
      "evidenceId": "E2",
      "ok": true,
      "ms": 309
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint resolved to CoinGecko coin ai-frontier",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1464,
      "detail": "gemini-3.5-flash · calls: get_market_chart, get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ",
      "evidenceId": "E3",
      "ok": true,
      "ms": 182
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E4",
      "ok": true,
      "ms": 411
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=ai-frontier points=22",
      "evidenceId": "E5",
      "ok": true,
      "ms": 475
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=58QyXQ1UDgHh64EiTsCeevVM9cLPqBDNf3qZE6EdfUhZ pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 644
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 768,
      "detail": "gemini-3.5-flash · answer (124 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 35, rating Risky (knockout)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1082,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=decentralized-finance-defi peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 743
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1658,
      "detail": "gemini-3.5-flash · answer (1000 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 15.926254670653618",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 3744,
      "detail": "gemini-3.5-flash · answer (2149 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 15.926254670653618",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 71.94805194805195",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 71.94805194805195",
      "ok": false
    }
  ],
  "hash": "8d47a1e6474cf873ad8cb948c734bc85fd014176f1aa471e642bd14a6887d935",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 10784
}
```

</details>

### Jupiter (`jupiter-exchange-solana`): Healthy 80.0

HTTP 200, waktu total 6.9 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "jupiter-exchange-solana",
  "asOf": "2026-12-12T14:52:56.780Z",
  "coin": {
    "coinId": "jupiter-exchange-solana",
    "mint": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
    "name": "Jupiter",
    "symbol": "JUP",
    "image": "https://coin-images.coingecko.com/coins/images/34188/small/jup.png?1704266489",
    "categories": [
      "Decentralized Exchange (DEX)",
      "Exchange-based Tokens",
      "Decentralized Finance (DeFi)",
      "Perpetuals",
      "Solana Ecosystem",
      "Launchpad",
      "GMCI DeFi Index",
      "Dex Aggregator",
      "GMCI Index",
      "Made in USA",
      "Unichain Ecosystem"
    ],
    "priceUsd": 0.194438,
    "marketCapUsd": 644987672
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 3031758.3661,
      "display": "$3.03M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $3.03M, which scores 100 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.05190256876723684,
      "display": "0.0519",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The turnover of 0.0519 falls comfortably within the normal 0.01 to 1.0 range, indicating healthy trading activity without extreme wash trading signals (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 139039,
      "display": "139,039",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention is strong with 139,039 watchlist users, surpassing the 100,000 threshold (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The mint authority has been successfully revoked, eliminating the risk of unauthorized future token minting (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority is revoked, preventing any arbitrary freezing of holder balances (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 64.7106,
      "display": "64.71%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The top-10 holders control 64.71% of the token supply, exceeding the 50% limit and yielding a zero score for concentration risk (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 89.6103896103896,
      "display": "89.6",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "The GeckoTerminal trust score is 89.6, well above the 70 benchmark required for full points (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 6.343448498498958,
      "display": "+6.3 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "The 30-day return relative to SOL is +6.3 pp, showing outperformance and earning maximum points (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 0.48,
      "display": "0.48",
      "score": 0,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 0)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The market cap to FDV ratio is 0.48, which sits below the 0.5 minimum for partial credit, reflecting future dilution overhead (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1047,
      "display": "1,047 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "The token has 1,047 days of price history, easily clearing the 365-day requirement for stability and longevity (E4, E-calc)."
    }
  ],
  "score": 80,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "Jupiter has a market capitalization of 644,987,672 USD, ranking 5 in its category.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "The coin's 30-day return is -23.74 percent, compared to the category median return of -34.57 percent.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Jupiter's fully diluted valuation is 1,333,257,385 USD with a market cap to FDV ratio of 0.48.",
      "evidenceIds": [
        "E1"
      ]
    },
    {
      "text": "The 30-day trading volume for Jupiter is 33,476,517 USD, resulting in a turnover of 0.0519.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "Jupiter has a Geckoterminal score of 89.61 and 139,039 watchlist users.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 80 rests on current market data. It still scores 0 on D2c top-10 holder share, D3b market cap / fdv. A coin can lose most of its value quickly even when today's liquidity, attention and history look healthy, and none of these indicators measures the team, the product or token unlocks.",
  "selfChecks": [
    "Check the Solana blockchain explorer to verify that mint and freeze authorities remain revoked.",
    "Review the top holder distribution on a Solana token explorer to confirm the top-10 holder concentration percentage.",
    "Inspect the GeckoTerminal pool page to verify the current liquidity depth and trust score.",
    "Consult token vesting and unlock schedules to evaluate the impact of the market cap to FDV ratio."
  ],
  "rejected": [
    {
      "agent": "A3",
      "text": "The liquidity depth is $3,031,758.36, which is well above the threshold of $1,000,000 for the top score (E6, E-calc).",
      "why": "numbers not found in cited evidence: $3,031,758.36"
    },
    {
      "agent": "A3",
      "text": "Despite robust liquidity depth and a long price history spanning 1,047 days, the token carries noteworthy structural vulnerabilities. Most prominently, the top-10 holders control 64.7106% of the supply, introducing substantial centralization and concentration risk that could destabilize the market if large stakeholders liquidate positions. Furthermore, a market cap to FDV ratio of 0.48 highlights a heavy overhang of unreleased tokens, pointing to future dilution pressures that could weigh on holder value over time.",
      "why": "cites no evidence id"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/jupiter-exchange-solana",
      "fetchedAt": "2026-12-12T14:52:57.085Z",
      "data": {
        "id": "jupiter-exchange-solana",
        "symbol": "jup",
        "name": "Jupiter",
        "image": "https://coin-images.coingecko.com/coins/images/34188/small/jup.png?1704266489",
        "categories": [
          "Decentralized Exchange (DEX)",
          "Exchange-based Tokens",
          "Decentralized Finance (DeFi)",
          "Perpetuals",
          "Solana Ecosystem",
          "Launchpad",
          "GMCI DeFi Index",
          "Dex Aggregator",
          "GMCI Index",
          "Made in USA",
          "Unichain Ecosystem"
        ],
        "platforms": {
          "solana": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
          "unichain": "0xbe51a5e8fa434f09663e8fb4cce79d0b2381afad"
        },
        "watchlist_portfolio_users": 139039,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.194438,
          "market_cap_usd": 644987672,
          "fully_diluted_valuation_usd": 1333257385,
          "total_volume_usd": 33476517,
          "market_cap_fdv_ratio": 0.48,
          "price_change_percentage_30d": -23.74153
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:57.885Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN, jsonParsed)",
      "fetchedAt": "2026-12-12T14:52:58.181Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "6861485326506476",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/jupiter-exchange-solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:52:58.268Z",
      "data": {
        "length": 1048,
        "first": [
          1706659200000,
          2.0000130973429164
        ],
        "at30": [
          1794441600000,
          0.2551138787718589
        ],
        "last": [
          1797087100000,
          0.19444085161382946
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN/info",
      "fetchedAt": "2026-12-12T14:52:58.489Z",
      "data": {
        "address": "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
        "name": "Jupiter",
        "symbol": "JUP",
        "coingecko_coin_id": "jupiter-exchange-solana",
        "gt_score": 89.6103896103896,
        "gt_score_details": {
          "pool": 85.714,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 87.5
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 824459,
          "distribution_percentage": {
            "top_10": "64.7106",
            "11_20": "6.4466",
            "21_40": "5.6417",
            "rest": "23.2011"
          },
          "last_updated": "2026-12-12T14:52:35Z"
        },
        "categories": [
          "Perpetuals Platforms"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/34188/large/jup.png?1704266489"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN/pools",
      "fetchedAt": "2026-12-12T14:52:58.500Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "C8Gr6AUuq9hEdSYJzoEpNcdjpojPZwqG5MtQbeouNNwg",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1354928.6695,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "C1MgLojNLWBKADvu9BHdtgzz1oZX4dZ5zGdGcgvvW8Wz",
            "name": "JUP / SOL",
            "dex": "orca",
            "reserve_in_usd": 413765.0462,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "Et6HnPjetV8AzmxNAfzKJ6ax5VM82ZB7phY465Ns5iZW",
            "name": "JUP / USDC",
            "dex": "zerofi",
            "reserve_in_usd": 56831.9097,
            "pool_created_at": "2026-06-16T00:25:35Z"
          },
          {
            "address": "2QrWsSWrGvoAqkDC5XSGqjS752RWLaopqAaGrbugSxBL",
            "name": "JUP / JitoSOL",
            "dex": "meteora",
            "reserve_in_usd": 291643.1718,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "HfgjZDmexhFVD28Vkb1NbQwWeXP3uDcVTLPjSGHmRHhL",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 169780.8464,
            "pool_created_at": "2024-05-27T22:12:00Z"
          },
          {
            "address": "HdsFGjjY46twFKjqHqUyT2bnRS4XCo1HaExts5CSNprU",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 158758.2353,
            "pool_created_at": "2024-04-24T11:12:00Z"
          },
          {
            "address": "EZVkeboWeXygtq8LMyENHyXdF5wpYrtExRNH9UwB1qYw",
            "name": "JUP / SOL 0.05%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 38175.7494,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "4Ui9QdDNuUaAGqCPcDSp191QrixLzQiLxJ1Gnqvz3szP",
            "name": "JUP / USDC",
            "dex": "orca",
            "reserve_in_usd": 37360.9254,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "3xNGdc58axYtrJ64STQz5TrdQWVtWHLR888iRBbWZnEe",
            "name": "MET / JUP",
            "dex": "meteora",
            "reserve_in_usd": 111527.0087,
            "pool_created_at": "2025-10-25T12:43:00Z"
          },
          {
            "address": "Eio6hAieGTAmKgfvbEfbnXke6o5kfEd74tqHm2Z9SFjf",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 17116.1983,
            "pool_created_at": "2026-05-01T00:00:03Z"
          },
          {
            "address": "6cDtJkcJKFEsGDhptmgvy3XtbwyRqnW3GoGcmnwVzJ7U",
            "name": "JUP / bSOL",
            "dex": "meteora",
            "reserve_in_usd": 154108.1954,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BhQEFZCRnWKQ21LEt4DUby7fKynfmLVJcNjfHNqjEF61",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 12092.8551,
            "pool_created_at": "2024-05-21T15:22:00Z"
          },
          {
            "address": "EoFtFBgdBXzKeqZc5dtYGvnKicWEvfEZGTZQM9eFTJ6b",
            "name": "MET / JUP",
            "dex": "meteora",
            "reserve_in_usd": 24049.3888,
            "pool_created_at": "2025-10-28T04:02:00Z"
          },
          {
            "address": "9ZpFyuMaHjSbM8feuarrWf4VZN2gmLxtwEc3e471n1KN",
            "name": "JUP / RAY 0.25%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 13253.0737,
            "pool_created_at": "2024-02-23T20:00:01Z"
          },
          {
            "address": "4hptCQyCk84r9S56WiB8SdPY3kvne7oU4CsQf4pAF6AE",
            "name": "STONKB / JUP",
            "dex": "raydium",
            "reserve_in_usd": 28273.6171,
            "pool_created_at": "2026-09-15T21:30:05Z"
          },
          {
            "address": "6sT1fW2omQZxvUVnfrqSULdrauZ7tGDgdBcZcZF3Fu73",
            "name": "USDC / JUP",
            "dex": "meteora",
            "reserve_in_usd": 7699.6625,
            "pool_created_at": "2024-07-06T18:03:51Z"
          },
          {
            "address": "3v2am7LrJD3Vc3XN6b6gH8whQqXbR3u2La3N4BdCzxu3",
            "name": "JUP / PYTH 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 30592.444,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "AUgbdzNob9S8MiVHm4Qruqz3VsZGoqtMZnSzv45juDbL",
            "name": "JUP / USDC",
            "dex": "meteora",
            "reserve_in_usd": 77667.1046,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "BdFK8v9bVSe9pSXSdGZfL4pzjRpeSyfrkePGiM1cZEdt",
            "name": "JUPCAT / JUP",
            "dex": "raydium",
            "reserve_in_usd": 24964.7532,
            "pool_created_at": "2026-09-06T10:16:53Z"
          },
          {
            "address": "7qt1qBnQ5CNNpMH1no6jYAzuyazP5QWXsUZB7dot5kga",
            "name": "JUP / SOL",
            "dex": "meteora",
            "reserve_in_usd": 9169.511,
            "pool_created_at": "2026-05-01T00:01:12Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:52:59.270Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 3031758.3661,
        "turnover": 0.05190256876723684,
        "watchlist_users": 139039,
        "top10_pct": 64.7106,
        "gt_score": 89.6103896103896,
        "return_30d_pct": -23.78272301378305,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 6.343448498498958,
        "mc_fdv": 0.48,
        "history_days": 1047,
        "score": 80,
        "peer_category": "Decentralized Exchange (DEX)",
        "peer_count": 20,
        "peer_median_market_cap_usd": 177110336,
        "peer_median_return_30d_pct": -34.57215,
        "coin_rank_in_category": 5
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=decentralized-exchange&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:00.219Z",
      "data": {
        "category_id": "decentralized-exchange",
        "category_name": "Decentralized Exchange (DEX)",
        "listed": 50,
        "coin_rank_in_category": 5,
        "peers": [
          {
            "id": "hyperliquid",
            "symbol": "hype",
            "market_cap": 14324614357,
            "price_change_percentage_30d": -14.5883
          },
          {
            "id": "uniswap",
            "symbol": "uni",
            "market_cap": 2302350324,
            "price_change_percentage_30d": -37.3857
          },
          {
            "id": "aster-2",
            "symbol": "aster",
            "market_cap": 990700363,
            "price_change_percentage_30d": -40.5641
          },
          {
            "id": "pump-fun",
            "symbol": "pump",
            "market_cap": 814777494,
            "price_change_percentage_30d": -31.3663
          },
          {
            "id": "lighter",
            "symbol": "lit",
            "market_cap": 487054217,
            "price_change_percentage_30d": -37.9362
          },
          {
            "id": "pancakeswap-token",
            "symbol": "cake",
            "market_cap": 477594417,
            "price_change_percentage_30d": -22.8474
          },
          {
            "id": "raydium",
            "symbol": "ray",
            "market_cap": 302918045,
            "price_change_percentage_30d": -29.0628
          },
          {
            "id": "aero",
            "symbol": "aero",
            "market_cap": 269642025,
            "price_change_percentage_30d": -35.0537
          },
          {
            "id": "curve-dao-token",
            "symbol": "crv",
            "market_cap": 201530673,
            "price_change_percentage_30d": -46.3001
          },
          {
            "id": "gnosis",
            "symbol": "gno",
            "market_cap": 192124222,
            "price_change_percentage_30d": -33.2875
          },
          {
            "id": "pendle",
            "symbol": "pendle",
            "market_cap": 162096450,
            "price_change_percentage_30d": -37.768
          },
          {
            "id": "falcon-finance-ff",
            "symbol": "ff",
            "market_cap": 161289162,
            "price_change_percentage_30d": -48.8312
          },
          {
            "id": "thorchain",
            "symbol": "rune",
            "market_cap": 144822652,
            "price_change_percentage_30d": -25.9768
          },
          {
            "id": "o1-exchange",
            "symbol": "o",
            "market_cap": 111659763,
            "price_change_percentage_30d": 47.1489
          },
          {
            "id": "meteora",
            "symbol": "met",
            "market_cap": 91525683,
            "price_change_percentage_30d": -44.0753
          },
          {
            "id": "1inch",
            "symbol": "1inch",
            "market_cap": 68393623,
            "price_change_percentage_30d": -34.115
          },
          {
            "id": "havven",
            "symbol": "snx",
            "market_cap": 67669699,
            "price_change_percentage_30d": -27.2432
          },
          {
            "id": "orca",
            "symbol": "orca",
            "market_cap": 62292422,
            "price_change_percentage_30d": -16.9968
          },
          {
            "id": "edgex",
            "symbol": "edge",
            "market_cap": 60201060,
            "price_change_percentage_30d": -50.6202
          },
          {
            "id": "aerodrome-finance",
            "symbol": "aero",
            "market_cap": 57076593,
            "price_change_percentage_30d": -35.0293
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=jupiter-exchange-solana",
      "evidenceId": "E1",
      "ok": true,
      "ms": 304
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id jupiter-exchange-solana",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 788,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 13
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      "evidenceId": "E3",
      "ok": true,
      "ms": 299
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=jupiter-exchange-solana points=1048",
      "evidenceId": "E4",
      "ok": true,
      "ms": 395
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      "evidenceId": "E5",
      "ok": true,
      "ms": 613
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 620
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 770,
      "detail": "gemini-3.5-flash-lite · answer (80 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 80, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 534,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=decentralized-exchange peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 415
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1051,
      "detail": "gemini-3.5-flash-lite · answer (633 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2379,
      "detail": "gemini-3.5-flash-lite · answer (2398 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: $3,031,758.36",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: cites no evidence id",
      "ok": false
    }
  ],
  "hash": "ecee900fcdeaaca4ca9ac956a868bfd8455914e84f85238ee60e2427ece8352a",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 6870
}
```

</details>

### PONKE (`ponke`): Healthy 90.0, burned mint authority

HTTP 200, waktu total 7.0 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "ponke",
  "asOf": "2026-12-12T14:53:03.707Z",
  "coin": {
    "coinId": "ponke",
    "mint": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
    "name": "PONKE",
    "symbol": "PONKE",
    "image": "https://coin-images.coingecko.com/coins/images/33929/small/ponke-logo.png?1747200908",
    "categories": [
      "Solana Ecosystem",
      "Meme",
      "Base Ecosystem",
      "Solana Meme",
      "Base Meme",
      "Made in USA",
      "Base Native"
    ],
    "priceUsd": 0.01446172,
    "marketCapUsd": 8047786
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 1087961.9582000002,
      "display": "$1.09M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $1,087,961.96, which meets the requirement for the maximum score of 100 as pool reserves are >= $1,000,000 (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.5226415066205786,
      "display": "0.5226",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover is 0.523, falling within the healthy 0.01 to 1.0 range for trading activity (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 147705,
      "display": "147,705",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention stands at 147,705 watchlist users, easily surpassing the 100,000 threshold for a score of 100 (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "11111111111111111111111111111111",
      "display": "burned (1111…1111)",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority is burned to address 11,111,111,111,111,112,000,000,000,000,000, successfully achieving a score of 100 (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority is revoked, securing a full score of 100 (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 50.2925,
      "display": "50.29%",
      "score": 0,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 50.29%, which exceeds the 50% limit and results in a score of 0 (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 80.25974025974025,
      "display": "80.3",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 80.3, satisfying the requirement of being >= 70 for a score of 100 (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 20.85697918538488,
      "display": "+20.9 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is +20.9 pp, outperforming the benchmark and earning a score of 100 (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV ratio is 1.00, meeting the criteria of >= 0.8 for the top score (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1085,
      "display": "1,085 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history equals 1,085 days, well above the 365-day threshold for a score of 100 (E4, E-calc)."
    }
  ],
  "score": 90,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "PONKE has a market capitalization of $8.05M, which is below the category median of $151.97M among Meme peers.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "Over the last 30 days, PONKE recorded a price change of -6.94%, compared to the peer median of -27.09%.",
      "evidenceIds": [
        "E1",
        "E7"
      ]
    },
    {
      "text": "PONKE maintains a fully diluted valuation of $8.05M and a market cap to FDV ratio of 1.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "PONKE's top 10 holders concentrate 50.29% of the supply.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "Despite strong liquidity and established history, the token exhibits centralization risk with the top-10 holders controlling 50.29% of the supply, slightly exceeding the 50% threshold and resulting in a zero score for holder concentration (E5, E-calc). High concentration among a small group of wallets leaves the token vulnerable to coordinated selling pressure or sudden liquidity withdrawal, posing a latent risk to market stability.",
  "selfChecks": [
    "Verify the mint and freeze authority status on Solana block explorers like Solscan using the mint address 5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC.",
    "Check the top-10 holder distribution on a block explorer to confirm the 50.29% concentration figure (E5, E-calc).",
    "Inspect the liquidity depth and GeckoTerminal trust score on GeckoTerminal for the corresponding pool pairs.",
    "Review historical price data and age of the token to confirm the 1,085 days of price history (E4, E-calc)."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The token's trading activity shows a turnover of 0.522641, backed by a total volume of $4206107.",
      "why": "numbers not found in cited evidence: 0.522641"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": false,
      "detail": "CoinGecko reports \"yes\", Solana RPC reports 11111111111111111111111111111111 (burn address, no one can sign for it); mismatch, the RPC value is used"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/ponke",
      "fetchedAt": "2026-12-12T14:53:04.081Z",
      "data": {
        "id": "ponke",
        "symbol": "ponke",
        "name": "PONKE",
        "image": "https://coin-images.coingecko.com/coins/images/33929/small/ponke-logo.png?1747200908",
        "categories": [
          "Solana Ecosystem",
          "Meme",
          "Base Ecosystem",
          "Solana Meme",
          "Base Meme",
          "Made in USA",
          "Base Native"
        ],
        "platforms": {
          "solana": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
          "base": "0x4a0c64af541439898448659aedcec8e8e819fc53"
        },
        "watchlist_portfolio_users": 147705,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.01446172,
          "market_cap_usd": 8047786,
          "fully_diluted_valuation_usd": 8047786,
          "total_volume_usd": 4206107,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -6.94396
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:04.907Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:05.100Z",
      "data": {
        "mintAuthority": "11111111111111111111111111111111",
        "freezeAuthority": null,
        "supply": "555531735540472700",
        "decimals": 9,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/ponke/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:05.347Z",
      "data": {
        "length": 1086,
        "first": [
          1703376000000,
          0.03231662225053103
        ],
        "at30": [
          1794441600000,
          0.016000964428214623
        ],
        "last": [
          1797087110000,
          0.014517804261205015
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC/info",
      "fetchedAt": "2026-12-12T14:53:05.369Z",
      "data": {
        "address": "5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
        "name": "Ponke",
        "symbol": "PONKE",
        "coingecko_coin_id": "ponke",
        "gt_score": 80.25974025974025,
        "gt_score_details": {
          "pool": 74.286,
          "transaction": 100,
          "creation": 100,
          "info": 100,
          "holders": 75
        },
        "mint_authority": "yes",
        "freeze_authority": "no",
        "holders": {
          "count": 68128,
          "distribution_percentage": {
            "top_10": "50.2925",
            "11_20": "11.9093",
            "21_40": "8.7179",
            "rest": "29.0803"
          },
          "last_updated": "2026-12-12T14:51:17Z"
        },
        "categories": [
          "Animal",
          "Bonk Flippers",
          "Tiktok Memes"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/33929/large/ponke-logo.png?1747200908"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC/pools",
      "fetchedAt": "2026-12-12T14:53:05.489Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "5uTwG3y3F5cx4YkodgTjWEHDrX5HDKZ5bZZ72x8eQ6zE",
            "name": "PONKE / SOL",
            "dex": "raydium",
            "reserve_in_usd": 906623.8168,
            "pool_created_at": "2023-12-24T04:10:28Z"
          },
          {
            "address": "DMKDcQ7Bi3gKNLYPb8Gn3hkTKfUcghVz2xafET2Mttn5",
            "name": "PONKE / Coinomi",
            "dex": "orca",
            "reserve_in_usd": 15113.3266,
            "pool_created_at": "2025-11-21T11:47:41Z"
          },
          {
            "address": "9tYh2MMC7vtAeKnCta6ZHjYrsYnXDPdgLWFaR8NeQVeL",
            "name": "seige / PONKE",
            "dex": "raydium-clmm",
            "reserve_in_usd": 18814.5664,
            "pool_created_at": "2026-05-11T18:45:37Z"
          },
          {
            "address": "CeNoKCBoX2QTUDhEyX3cXjKFocwvEspzzan15QgNVEe4",
            "name": "PONKE / SOL",
            "dex": "orca",
            "reserve_in_usd": 1757.9342,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "4ZiyQXhXVjz8Sx5ZGkPgBNsvNJf6DRuDtEhMj7wHmU4b",
            "name": "EGG / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 633.9642,
            "pool_created_at": "2025-07-03T10:13:46Z"
          },
          {
            "address": "esM8m5xkf85uxWkEJYd4i43hrzr6KEp6KnySLCY4ZJ8",
            "name": "PONKE / MOODENG",
            "dex": "raydium-clmm",
            "reserve_in_usd": 749.7858,
            "pool_created_at": "2024-11-26T13:40:00Z"
          },
          {
            "address": "3MNmufq5CGkENix9QAzNRPexbKULKnfQqxck5Zwj8pgT",
            "name": "Rich / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 469.8125,
            "pool_created_at": "2024-05-24T03:24:00Z"
          },
          {
            "address": "CsJTG4mospaCYvwQghmL5SAqh8YUkBw6YyzBrbfvTDSN",
            "name": "PONKE / USDC",
            "dex": "orca",
            "reserve_in_usd": 405.0239,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "ugLKM4nwEK5PKD9HqH8Mef3cxuLqEyhQdnJkcBnmbTf",
            "name": "BURN / PONKE",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 416.8438,
            "pool_created_at": "2026-10-21T13:01:02Z"
          },
          {
            "address": "56GZu9NNe2wBJQZ1HJz2rBvMQrvw4Vqode99hKZxBspx",
            "name": "PONKE / SOL",
            "dex": "orca",
            "reserve_in_usd": 446.7234,
            "pool_created_at": "2023-12-26T21:13:02Z"
          },
          {
            "address": "2RajC8tUAXq5As2dWs9oHaQMMBWQXZhKBfLcPnpw86TL",
            "name": "PONKE / SOL",
            "dex": "meteora",
            "reserve_in_usd": 179.9989,
            "pool_created_at": "2024-04-18T18:28:00Z"
          },
          {
            "address": "EptBeQ14QffPBBQ9u1z6o8dTtETKohKopScTYe2aQoHt",
            "name": "PONKE / $WIF",
            "dex": "orca",
            "reserve_in_usd": 76.9478,
            "pool_created_at": "2024-04-17T17:56:00Z"
          },
          {
            "address": "EE53eodBHE4NQbdWVfZuRyh7S1egU6EhFaAR2mFhruu4",
            "name": "CORN / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 68.1768,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "A5XGF2dxRtxoTs7Y4Ckmgsxp7hLJxvn1pS7wqUm3F41",
            "name": "PONKE / Bonk",
            "dex": "orca",
            "reserve_in_usd": 57.3772,
            "pool_created_at": "2024-01-13T00:23:02Z"
          },
          {
            "address": "5vsPBgbQLGaJLRyjoAfQ89aGaGCUDZvEkPnsf2XSKMAS",
            "name": "WYNN / PONKE",
            "dex": "orca",
            "reserve_in_usd": 0.867,
            "pool_created_at": "2024-03-27T13:07:18Z"
          },
          {
            "address": "4Ye54CW66Lr1vKavRx3B2g1Atd8iE5QxJfrUCkHGJ2GP",
            "name": "TEA / PONKE",
            "dex": "raydium",
            "reserve_in_usd": 0.2197,
            "pool_created_at": "2024-07-11T14:26:00Z"
          },
          {
            "address": "AKnQMzJ1ZG2F53uyvTnQLfrESkWNVVMRin4DHV1KMAoX",
            "name": "BILL / PONKE",
            "dex": "orca",
            "reserve_in_usd": 102674.1304,
            "pool_created_at": "2024-07-22T14:27:01Z"
          },
          {
            "address": "j3XujK2kdwZsyGfi37NHCYyJC4cBUBLfLDmDzm9Fxtp",
            "name": "$RE / PONKE",
            "dex": "meteora",
            "reserve_in_usd": 29795.2095,
            "pool_created_at": "2024-07-13T23:37:26Z"
          },
          {
            "address": "GXXvjm43rAzSMZXncvhxuUwtumYLg5X9z9kC4QkWAYyr",
            "name": "PONKE / SOL 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 3245.4843,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "D7NBS5giN1f8aQ4EvF481wmfaWqa9eRnWz3wM6H9bpNe",
            "name": "PONKE / USDT",
            "dex": "meteora",
            "reserve_in_usd": 6431.749,
            "pool_created_at": "2024-05-20T19:42:00Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:06.155Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 1087961.9582000002,
        "turnover": 0.5226415066205786,
        "watchlist_users": 147705,
        "top10_pct": 50.2925,
        "gt_score": 80.25974025974025,
        "return_30d_pct": -9.269192326897125,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 20.85697918538488,
        "mc_fdv": 1,
        "history_days": 1085,
        "score": 90,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 151966857.5,
        "peer_median_return_30d_pct": -27.09365,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:07.213Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "bonk",
            "symbol": "bonk",
            "market_cap": 166980893,
            "price_change_percentage_30d": -28.3144
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "dogwifcoin",
            "symbol": "wif",
            "market_cap": 113701593,
            "price_change_percentage_30d": -25.3666
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=ponke",
      "evidenceId": "E1",
      "ok": true,
      "ms": 374
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id ponke",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 809,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_market_chart, get_onchain_token, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 17
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
      "evidenceId": "E3",
      "ok": true,
      "ms": 198
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=ponke points=1086",
      "evidenceId": "E4",
      "ok": true,
      "ms": 457
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC",
      "evidenceId": "E5",
      "ok": true,
      "ms": 474
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=5z3EqYQo9HiCEs3R84RCDMu2n7anpDMxRhdK8PSWmrRC pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 589
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 665,
      "detail": "gemini-3.5-flash-lite · answer (49 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 90, rating Healthy",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1058,
      "detail": "gemini-3.5-flash-lite · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1305,
      "detail": "gemini-3.5-flash-lite · answer (944 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 0.522641",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 2183,
      "detail": "gemini-3.5-flash-lite · answer (2235 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (3 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    }
  ],
  "hash": "2515d2d7b4fce5d014177a4bec35e249c04967017f7f3ac8be7ffc308aa0613a",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 6995
}
```

</details>

### Quantum Pepe (mint): Caution 40.0, deterministic mode

HTTP 200, waktu total 3.1 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "deterministic",
  "agentsRun": [],
  "query": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
  "asOf": "2026-12-12T14:53:10.730Z",
  "coin": {
    "coinId": "quantum-pepe",
    "mint": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
    "name": "Quantum Pepe",
    "symbol": "QEPE",
    "image": "https://coin-images.coingecko.com/coins/images/102180650/small/sw0fw9thlxak2tzzevt84bio2smz.?1796974878",
    "categories": [
      "Solana Ecosystem"
    ],
    "priceUsd": 0.00023441,
    "marketCapUsd": 0
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 138461.1223,
      "display": "$138.46K",
      "score": 50,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 50)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $138.46K, which scores 50 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 31,
      "display": "31",
      "score": 0,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention (watchlist users) is 31, which scores 0 under the rule \"100 if >= 100,000; 50 if >= 10,000; 0 below\" (E2, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E4, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E4, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 30.3054,
      "display": "30.31%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 30.31%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 73.0909090909091,
      "display": "73.1",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 73.1, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E5",
        "E3"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 0,
      "display": "0.00",
      "score": 0,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 0)",
      "evidenceIds": [
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV is 0.00, which scores 0 under the rule \"100 if >= 0.8; 50 if >= 0.5; 0 below\" (E2, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 2,
      "display": "2 days",
      "score": 0,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 0)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history is 2 days, which scores 0 under the rule \"100 if >= 365 days; 50 if >= 90 days; 0 below\" (E5, E-calc)."
    }
  ],
  "score": 40,
  "outlook": "Caution",
  "knockout": false,
  "findings": [
    {
      "text": "Its market cap of $0.00 is below the median of 20 category peers, $2.50B.",
      "evidenceIds": [
        "E2",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $138.46K in reserves in total.",
      "evidenceIds": [
        "E6",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 30.31% of the supply.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    },
    {
      "text": "CoinGecko has 2 days of daily price history for it.",
      "evidenceIds": [
        "E5",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 40 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, D2d geckoterminal trust score, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure.",
    "Read the CoinGecko page (https://www.coingecko.com/en/coins/quantum-pepe) for the token unlock schedule and supply details."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL/info",
      "fetchedAt": "2026-12-12T14:53:11.336Z",
      "data": {
        "address": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
        "name": "Quantum Pepe",
        "symbol": "QEPE",
        "coingecko_coin_id": "quantum-pepe",
        "gt_score": 73.0909090909091,
        "gt_score_details": {
          "pool": 65.714,
          "transaction": 64,
          "creation": 0,
          "info": 100,
          "holders": 78.75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 3440,
          "distribution_percentage": {
            "top_10": "30.3054",
            "11_20": "10.0445",
            "21_40": "12.4064",
            "rest": "47.2437"
          },
          "last_updated": "2026-12-12T14:51:57Z"
        },
        "categories": [
          "Pepe"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/102180650/large/sw0fw9thlxak2tzzevt84bio2smz.?1796974878"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/quantum-pepe",
      "fetchedAt": "2026-12-12T14:53:11.700Z",
      "data": {
        "id": "quantum-pepe",
        "symbol": "qepe",
        "name": "Quantum Pepe",
        "image": "https://coin-images.coingecko.com/coins/images/102180650/small/sw0fw9thlxak2tzzevt84bio2smz.?1796974878",
        "categories": [
          "Solana Ecosystem"
        ],
        "platforms": {
          "solana": "A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL"
        },
        "watchlist_portfolio_users": 31,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.00023441,
          "market_cap_usd": 0,
          "fully_diluted_valuation_usd": 226485,
          "total_volume_usd": 512311,
          "market_cap_fdv_ratio": 0,
          "price_change_percentage_30d": null
        }
      }
    },
    {
      "id": "E3",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:12.207Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E4",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:12.380Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "966047367678408",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/coins/quantum-pepe/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:12.573Z",
      "data": {
        "length": 3,
        "first": [
          1796947200000,
          0.00027882196719297334
        ],
        "at30": null,
        "last": [
          1797087120000,
          0.00023425185277627824
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL/pools",
      "fetchedAt": "2026-12-12T14:53:12.753Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "ctAdHpqLb6XFdKMjhKHRnv28uP6pe3f66ABUDv7CKhG",
            "name": "QEPE / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 51738.0409,
            "pool_created_at": "2026-12-09T23:20:45Z"
          },
          {
            "address": "5VwtPKDteHUsxxMo51Jv7gKY62LkR5ufKjUEvhNoM4Wk",
            "name": "QEPE / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3749.2057,
            "pool_created_at": "2026-12-10T00:50:42Z"
          },
          {
            "address": "3DSA2Pq1WGqwriSsB12SjqhhFpnHqBu7y1G22NRz8cRh",
            "name": "SHRINCS / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4881.695,
            "pool_created_at": "2026-12-10T00:14:10Z"
          },
          {
            "address": "67cxm9wGMsUxkqrZRBTWVaWi1vgc7MXpcDzWboMqMasq",
            "name": "QOBO / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 606.6359,
            "pool_created_at": "2026-12-10T03:17:08Z"
          },
          {
            "address": "AV9GHPGXpGz4hGPbW7TJRecmcxviugMchFRx4NbMopgu",
            "name": "QINU / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 878.9215,
            "pool_created_at": "2026-12-10T03:05:23Z"
          },
          {
            "address": "BBFh6dyzpsjZfHXniasio2vu5iryHRT2hcPijKCe1LYM",
            "name": "Qoge / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 985.9495,
            "pool_created_at": "2026-12-10T00:55:24Z"
          },
          {
            "address": "C4tRHC3pLHDvNBFdVhN4fxV61UcLhcQ1urx9DKjMguhJ",
            "name": "QEPTTC / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 1881.3609,
            "pool_created_at": "2026-12-12T08:24:42Z"
          },
          {
            "address": "9tmaPUEzE3wcnoXWwc91Pi4ihxjaCouW2nKArS27xxHJ",
            "name": "Qork / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4365.5891,
            "pool_created_at": "2026-12-09T23:40:56Z"
          },
          {
            "address": "8TL9WYFNGYnSTL5uVxCbFNPYofPB4qsdwdLyhZwcEt6T",
            "name": "qFROG / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 4172.2878,
            "pool_created_at": "2026-12-09T23:30:25Z"
          },
          {
            "address": "Cvi5dVnawELnDPCScHVMr66VhrDnQbpcR615r3aBactB",
            "name": "QMICKEY / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 3148.1024,
            "pool_created_at": "2026-12-09T23:55:27Z"
          },
          {
            "address": "4pyF3i3yvwxpU74t8iEFHsaWyUqbtbd8kiB4nsS4q7VE",
            "name": "QEPE / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 331.4384,
            "pool_created_at": "2026-12-10T02:49:59Z"
          },
          {
            "address": "HfwEfba1zDN1rz7DrpF43WRfBGrqdTEDJWr7tAr2AYXb",
            "name": "QALPACA / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 563.7886,
            "pool_created_at": "2026-12-10T04:10:57Z"
          },
          {
            "address": "AUrx9q6WDtFo1rkgjYpAQgmcV59vchwD5jYcHRx7rZ69",
            "name": "QEPE / USDC",
            "dex": "raydium-clmm",
            "reserve_in_usd": 2.2396,
            "pool_created_at": "2026-12-10T03:38:21Z"
          },
          {
            "address": "E4MswFPbJLrPyhsHiPteA7ZCtB2N3qKQVJht8v7cqRtv",
            "name": "PEPE / QEPE",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 1.1069,
            "pool_created_at": "2026-12-10T03:13:49Z"
          },
          {
            "address": "Gqw22qTVPn5ckNSQcDhLAb35qF62MT5mVDD1yRSCPp7y",
            "name": "QEPE / SOL",
            "dex": "pumpswap",
            "reserve_in_usd": 0.0058,
            "pool_created_at": "2026-12-11T11:13:43Z"
          },
          {
            "address": "Dc5nyJUT8hZ9c7W97fmaQD3hoKzaNFyrTkX4i1fDnPuE",
            "name": "tony90chud / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 17445.3783,
            "pool_created_at": "2026-12-09T23:51:47Z"
          },
          {
            "address": "Ek4buhEXrxqu3ajeBQgtLS2SH9HQ3MDszaeypDxkDp1S",
            "name": "qFWOG / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 14298.0609,
            "pool_created_at": "2026-12-09T23:50:18Z"
          },
          {
            "address": "8AJKqEox1oWNi5bPery56nqdJLEttce7DdX3H3CAS3Nq",
            "name": "qINU / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 10035.0376,
            "pool_created_at": "2026-12-09T23:34:15Z"
          },
          {
            "address": "9SzwZQBJzZhTVSGyP2AnPDCVS4CLXZHYd4qWp2giz7xW",
            "name": "Pep / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 9812.8569,
            "pool_created_at": "2026-12-09T23:34:01Z"
          },
          {
            "address": "4QPiXarXjnGzRnappHG7YVMabe9XExrv9YrxYGi1hMpv",
            "name": "QOIN / QEPE",
            "dex": "pump-fun",
            "reserve_in_usd": 9563.4206,
            "pool_created_at": "2026-12-10T00:15:46Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:12.754Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 138461.1223,
        "watchlist_users": 31,
        "top10_pct": 30.3054,
        "gt_score": 73.0909090909091,
        "mc_fdv": 0,
        "history_days": 2,
        "score": 40,
        "peer_category": "Solana Ecosystem",
        "peer_count": 20,
        "peer_median_market_cap_usd": 2504022089.5,
        "peer_median_return_30d_pct": 0.00405,
        "coin_rank_in_category": null
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:13.612Z",
      "data": {
        "category_id": "solana-ecosystem",
        "category_name": "Solana Ecosystem",
        "listed": 50,
        "coin_rank_in_category": null,
        "peers": [
          {
            "id": "tether",
            "symbol": "usdt",
            "market_cap": 171833308339,
            "price_change_percentage_30d": 0.0747
          },
          {
            "id": "usd-coin",
            "symbol": "usdc",
            "market_cap": 69734514572,
            "price_change_percentage_30d": 0.0371
          },
          {
            "id": "solana",
            "symbol": "sol",
            "market_cap": 34563709482,
            "price_change_percentage_30d": -29.4369
          },
          {
            "id": "usds",
            "symbol": "usds",
            "market_cap": 7141577946,
            "price_change_percentage_30d": 0.0169
          },
          {
            "id": "wrapped-bitcoin",
            "symbol": "wbtc",
            "market_cap": 5648212221,
            "price_change_percentage_30d": -34.3166
          },
          {
            "id": "chainlink",
            "symbol": "link",
            "market_cap": 5538329203,
            "price_change_percentage_30d": -28.0276
          },
          {
            "id": "coinbase-wrapped-btc",
            "symbol": "cbbtc",
            "market_cap": 5137491758,
            "price_change_percentage_30d": -34.3274
          },
          {
            "id": "ethena-usde",
            "symbol": "usde",
            "market_cap": 4695136093,
            "price_change_percentage_30d": 0.0763
          },
          {
            "id": "global-dollar",
            "symbol": "usdg",
            "market_cap": 2537954055,
            "price_change_percentage_30d": 0.0053
          },
          {
            "id": "hashnote-usyc",
            "symbol": "usyc",
            "market_cap": 2521087262,
            "price_change_percentage_30d": 0.3203
          },
          {
            "id": "paypal-usd",
            "symbol": "pyusd",
            "market_cap": 2486956917,
            "price_change_percentage_30d": 0.0228
          },
          {
            "id": "ondo-us-dollar-yield",
            "symbol": "usdy",
            "market_cap": 2362342168,
            "price_change_percentage_30d": 0.2165
          },
          {
            "id": "blackrock-usd-institutional-digital-liquidity-fund",
            "symbol": "buidl",
            "market_cap": 2084397349,
            "price_change_percentage_30d": 0
          },
          {
            "id": "usd1-wlfi",
            "symbol": "usd1",
            "market_cap": 2077573476,
            "price_change_percentage_30d": 0.0934
          },
          {
            "id": "pax-gold",
            "symbol": "paxg",
            "market_cap": 1620947797,
            "price_change_percentage_30d": -5.7733
          },
          {
            "id": "open-usd",
            "symbol": "ousd",
            "market_cap": 1497735342,
            "price_change_percentage_30d": -0.0715
          },
          {
            "id": "aave",
            "symbol": "aave",
            "market_cap": 1367733752,
            "price_change_percentage_30d": -22.1991
          },
          {
            "id": "ethena",
            "symbol": "ena",
            "market_cap": 1360061700,
            "price_change_percentage_30d": -29.1188
          },
          {
            "id": "usdgo",
            "symbol": "usdgo",
            "market_cap": 1127532401,
            "price_change_percentage_30d": 0.0028
          },
          {
            "id": "ethena-staked-usde",
            "symbol": "susde",
            "market_cap": 873820922,
            "price_change_percentage_30d": 0.4721
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
      "evidenceId": "E1",
      "ok": true,
      "ms": 606
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=quantum-pepe",
      "evidenceId": "E2",
      "ok": true,
      "ms": 364
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint resolved to CoinGecko coin quantum-pepe",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A1: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E3",
      "ok": true,
      "ms": 4
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL",
      "evidenceId": "E4",
      "ok": true,
      "ms": 174
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=quantum-pepe points=3",
      "evidenceId": "E5",
      "ok": true,
      "ms": 370
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=A5uLjxNRJEJeR7gUGYGJJePXkFC6Wijq7neJnh3s5AaL pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 549
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 40, rating Caution",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=solana-ecosystem peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 858
    }
  ],
  "hash": "9fbc236eb71e9ff4f5565b647cc768ea80bbfec703506055177c263d5f5c682d",
  "attribution": "Powered by CoinGecko API",
  "durationMs": 2946
}
```

</details>

### Trump Accounts (mint): Risky 35.0, onchain data only

HTTP 200, waktu total 7.3 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "partial",
  "agentsRun": [
    "A1",
    "A2"
  ],
  "query": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
  "asOf": "2026-12-12T09:51:27.693Z",
  "coin": {
    "coinId": null,
    "mint": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
    "name": "Trump Accounts",
    "symbol": "TA",
    "image": "https://assets.geckoterminal.com/vr6g3t4rhn0d89fub9r8rg94q60h",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 76412.18809999998,
      "display": "$76.41K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $76.41K, which scores 0 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 26.8033,
      "display": "26.80%",
      "score": 100,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 26.80%, which scores 100 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 63.24545454545455,
      "display": "63.2",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 63.2, which scores 50 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 35,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "Liquidity for the asset is currently recorded at 76412.18809999998 USD.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders control 26.8033 percent of the total supply.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $76.41K in reserves in total.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 35 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, D2c top-10 holder share, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1a liquidity depth, D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The coin's health score is 35, which is significantly lower than its governance and transparency score of 63.24545454545455.",
      "why": "numbers not found in cited evidence: 63.24545454545455"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU/info",
      "fetchedAt": "2026-12-12T09:51:28.100Z",
      "data": {
        "address": "Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
        "name": "Trump Accounts",
        "symbol": "TA",
        "coingecko_coin_id": null,
        "gt_score": 63.24545454545455,
        "gt_score_details": {
          "pool": 54.286,
          "transaction": 100,
          "creation": 0,
          "info": 40,
          "holders": 66.25
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 3342,
          "distribution_percentage": {
            "top_10": "26.8033",
            "11_20": "10.4564",
            "21_40": "12.7002",
            "rest": "50.0401"
          },
          "last_updated": "2026-12-12T09:49:11Z"
        },
        "categories": [
          "Donald Trump",
          "Us Presidential Election 2024"
        ],
        "image_url": "https://assets.geckoterminal.com/vr6g3t4rhn0d89fub9r8rg94q60h"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:29.534Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:29.737Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "951167799550981",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU/pools",
      "fetchedAt": "2026-12-12T09:51:29.958Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "45YzTFoNHrkgvg2UDmCGGALhYcarVXutu3C3Y4bwBkWX",
            "name": "TA / SOL",
            "dex": "pumpswap",
            "reserve_in_usd": 38092.4369,
            "pool_created_at": "2026-12-11T21:16:45Z"
          },
          {
            "address": "43w1KFYb9A9tHBJCvWTEvbaTYMgmxHqTcSitWv2kHtwT",
            "name": "TA / SOL",
            "dex": "meteora",
            "reserve_in_usd": 4417.607,
            "pool_created_at": "2026-12-11T21:55:23Z"
          },
          {
            "address": "3hE5eQLUH7wbJpCyMFW2UbKWnp7sEdKpCtjdNVue1Hdm",
            "name": "TA / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 6795.6533,
            "pool_created_at": "2026-12-12T01:03:37Z"
          },
          {
            "address": "42LmYa7n7Nn7qF5upEMU2BkuLsehQwH6p9WzHwmL4wen",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1149.2284,
            "pool_created_at": "2026-12-11T21:23:22Z"
          },
          {
            "address": "kdWVEjZ9u84DpmpdFQ3s7S2C2oHUH146NCR4BppbUVd",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1034.4062,
            "pool_created_at": "2026-12-11T21:26:13Z"
          },
          {
            "address": "7MbsF8RuLBszwoJf5SVkxSWdNUFU3HD6CLSkRgB9F3bb",
            "name": "Dream / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2971.5008,
            "pool_created_at": "2026-12-11T21:24:07Z"
          },
          {
            "address": "Ho2kXJFUUJHSQDEhK86K9zh9zMHErwqHXMeTr5qHhEPi",
            "name": "TA / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1317.7671,
            "pool_created_at": "2026-12-11T21:22:23Z"
          },
          {
            "address": "5PdihJqHPNLCYea9s3NmQFFPDqfr4Y3hVH6ywkNcRt9c",
            "name": "babytrump / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1016.7094,
            "pool_created_at": "2026-12-11T21:31:14Z"
          },
          {
            "address": "7dv7JEokh4NGd3EyHXvZvvZUiCKEo9uFB7JJfLYMobKf",
            "name": "TAC / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2211.6223,
            "pool_created_at": "2026-12-11T21:28:44Z"
          },
          {
            "address": "GYCxD9B2Yx8qantVjdrDpJE5qN1fkiceA81NNFdFQ1Xr",
            "name": "LEAP / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 2024.6107,
            "pool_created_at": "2026-12-11T21:24:32Z"
          },
          {
            "address": "Co2abKCTjb4MUenfN4KbicGM3M1qUYRGgGYBm1ZZ2gsb",
            "name": "leap / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 491.753,
            "pool_created_at": "2026-12-11T23:46:56Z"
          },
          {
            "address": "AsohjdZPdtRvDd2njdUapU5M5jaBQabyzQRWcVMjG3UF",
            "name": "Trumpcoin / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1302.8299,
            "pool_created_at": "2026-12-11T21:26:04Z"
          },
          {
            "address": "EjKZfEmiTA4g7zGV2DVRyLBSdnxw8XxQbUBPYLdVhet",
            "name": "TA / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 155.4198,
            "pool_created_at": "2026-12-11T23:04:44Z"
          },
          {
            "address": "Fgu6TjYb193iNjqDuViYKTxr1V6oLuzxQFeCuto6FVgd",
            "name": "1000 / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1119.1002,
            "pool_created_at": "2026-12-11T21:36:03Z"
          },
          {
            "address": "5vSg4S1V5vF6e7VfDPjJuxxCySQcC9FtPQP1mtMPdoXD",
            "name": "TI / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1297.0343,
            "pool_created_at": "2026-12-11T23:18:42Z"
          },
          {
            "address": "9GYkkNEBS8haU5Guxe6PuNiz8rrWV8QbAHFZ37x77Zca",
            "name": "530A / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1604.138,
            "pool_created_at": "2026-12-11T21:27:13Z"
          },
          {
            "address": "ZfxNmukdE2KXjZbPCgXQcogCY3FLsqZLDSMZDnrGyTa",
            "name": "TA / SOL",
            "dex": "orca",
            "reserve_in_usd": 51.9953,
            "pool_created_at": "2026-12-12T00:39:24Z"
          },
          {
            "address": "FG6FDquVi9fzhUQqkVgKFpd68aV24uzuhVsj8ZbAAai2",
            "name": "amerinu / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 6497.7304,
            "pool_created_at": "2026-12-11T21:22:05Z"
          },
          {
            "address": "Hy21HTmSfwdtAheC4cB3S4aCCgzzqJRb9hJ25j24cmo1",
            "name": "DREAM / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1716.0364,
            "pool_created_at": "2026-12-11T21:26:35Z"
          },
          {
            "address": "AAz8NLPMHkYnsyimiXMj6NPVot1NeWfSzcmtNnt9u7G9",
            "name": "JACK / TA",
            "dex": "pump-fun",
            "reserve_in_usd": 1144.6087,
            "pool_created_at": "2026-12-11T21:46:13Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:31.735Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 76412.18809999998,
        "top10_pct": 26.8033,
        "gt_score": 63.24545454545455,
        "score": 35
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
      "evidenceId": "E1",
      "ok": true,
      "ms": 407
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1427,
      "detail": "gemini-3-flash-preview · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 7
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU",
      "evidenceId": "E3",
      "ok": true,
      "ms": 204
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=Hmonn6V5txqdG5sgjQs4nWLRFhqT3oySh1iC4j78urPU pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 431
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1777,
      "detail": "gemini-3.5-flash-lite · answer (38 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 35, rating Risky",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 924,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1500,
      "detail": "gemini-3-flash-preview · answer (383 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 63.24545454545455",
      "ok": false
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "template findings",
      "detail": "added 1 code-written findings to reach 3",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A3: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 503; finishing deterministically",
      "ok": false
    }
  ],
  "hash": "6190ac04f99217428ce6f49878843364af1d8cc7d76ac5ba7debc3fa5c3ebf65",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 7155
}
```

</details>

### dogwifhat (`dogwifcoin`): Healthy 95.0, deterministic mode

HTTP 200, waktu total 1.4 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "deterministic",
  "agentsRun": [],
  "query": "dogwifcoin",
  "asOf": "2026-12-12T14:53:16.469Z",
  "coin": {
    "coinId": "dogwifcoin",
    "mint": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
    "name": "dogwifhat",
    "symbol": "WIF",
    "image": "https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg?1702499428",
    "categories": [
      "Solana Ecosystem",
      "Meme",
      "Dog-Themed",
      "Solana Meme",
      "GMCI Meme Index",
      "GMCI Index",
      "Unichain Ecosystem"
    ],
    "priceUsd": 0.113806,
    "marketCapUsd": 113675091
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 3412484.2480000015,
      "display": "$3.41M",
      "score": 100,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 100)",
      "evidenceIds": [
        "E6",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $3.41M, which scores 100 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E6, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": 0.18225022577725494,
      "display": "0.1823",
      "score": 100,
      "rule": "100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading) (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Turnover (24h volume / market cap) is 0.182, which scores 100 under the rule \"100 if 0.01 to 1.0; 50 if 0.002 to 0.01 or 1.0 to 3.0; 0 otherwise (dead or likely wash trading)\" (E1, E-calc)."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": 118955,
      "display": "118,955",
      "score": 100,
      "rule": "100 if >= 100,000; 50 if >= 10,000; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Investor attention (watchlist users) is 118,955, which scores 100 under the rule \"100 if >= 100,000; 50 if >= 10,000; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 44.8823,
      "display": "44.88%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 44.88%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E5, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 84.00000000000001,
      "display": "84.0",
      "score": 100,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 100)",
      "evidenceIds": [
        "E5",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 84.0, which scores 100 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E5, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": 3.499471977698697,
      "display": "+3.5 pp",
      "score": 100,
      "rule": "100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp (got 100)",
      "evidenceIds": [
        "E4",
        "E2",
        "E-calc"
      ],
      "available": true,
      "reason": "30-day return vs SOL is +3.5 pp, which scores 100 under the rule \"100 if above 0 pp; 50 if -20 pp to 0; 0 below -20 pp\" (E4, E2, E-calc)."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": 1,
      "display": "1.00",
      "score": 100,
      "rule": "100 if >= 0.8; 50 if >= 0.5; 0 below (got 100)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Market cap / FDV is 1.00, which scores 100 under the rule \"100 if >= 0.8; 50 if >= 0.5; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": 1096,
      "display": "1,096 days",
      "score": 100,
      "rule": "100 if >= 365 days; 50 if >= 90 days; 0 below (got 100)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Days of price history is 1,096 days, which scores 100 under the rule \"100 if >= 365 days; 50 if >= 90 days; 0 below\" (E4, E-calc)."
    }
  ],
  "score": 95,
  "outlook": "Healthy",
  "knockout": false,
  "findings": [
    {
      "text": "dogwifhat ranks #14 by market cap among the coins CoinGecko lists in \"Meme\".",
      "evidenceIds": [
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its market cap of $113.68M is below the median of 20 category peers, $151.97M.",
      "evidenceIds": [
        "E1",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Over 30 days the coin moved -25.0%, better than the peer median of -27.9%.",
      "evidenceIds": [
        "E1",
        "E7",
        "E-calc"
      ]
    },
    {
      "text": "Its Solana pools hold $3.41M in reserves in total.",
      "evidenceIds": [
        "E6",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 44.88% of the supply.",
      "evidenceIds": [
        "E5",
        "E-calc"
      ]
    },
    {
      "text": "CoinGecko has 1096 days of daily price history for it.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 95 rests on current market data. A coin can lose most of its value quickly even when today's liquidity, attention and history look healthy, and none of these indicators measures the team, the product or token unlocks.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure.",
    "Read the CoinGecko page (https://www.coingecko.com/en/coins/dogwifcoin) for the token unlock schedule and supply details."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports \"no\", Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/coins/dogwifcoin",
      "fetchedAt": "2026-12-12T14:53:16.969Z",
      "data": {
        "id": "dogwifcoin",
        "symbol": "wif",
        "name": "dogwifhat",
        "image": "https://coin-images.coingecko.com/coins/images/33566/small/dogwifhat.jpg?1702499428",
        "categories": [
          "Solana Ecosystem",
          "Meme",
          "Dog-Themed",
          "Solana Meme",
          "GMCI Meme Index",
          "GMCI Index",
          "Unichain Ecosystem"
        ],
        "platforms": {
          "solana": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
          "unichain": "0x97fadb3d000b953360fd011e173f12cddb5d70fa"
        },
        "watchlist_portfolio_users": 118955,
        "genesis_date": null,
        "market_data": {
          "current_price_usd": 0.113806,
          "market_cap_usd": 113675091,
          "fully_diluted_valuation_usd": 113675091,
          "total_volume_usd": 20717311,
          "market_cap_fdv_ratio": 1,
          "price_change_percentage_30d": -24.95887
        }
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:17.271Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:17.334Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "998836223434312",
        "decimals": 6,
        "owner": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/coins/dogwifcoin/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:17.727Z",
      "data": {
        "length": 1097,
        "first": [
          1702425600000,
          0.004696353598508952
        ],
        "at30": [
          1794441600000,
          0.15517690894286462
        ],
        "last": [
          1797087120000,
          0.11385841965159411
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E5",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm/info",
      "fetchedAt": "2026-12-12T14:53:17.742Z",
      "data": {
        "address": "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
        "name": "dogwifhat",
        "symbol": "$WIF",
        "coingecko_coin_id": "dogwifcoin",
        "gt_score": 84.00000000000001,
        "gt_score_details": {
          "pool": 100,
          "transaction": 64,
          "creation": 100,
          "info": 100,
          "holders": 75
        },
        "mint_authority": "no",
        "freeze_authority": "no",
        "holders": {
          "count": 264919,
          "distribution_percentage": {
            "top_10": "44.8823",
            "11_20": "11.2121",
            "21_40": "13.8883",
            "rest": "30.0173"
          },
          "last_updated": "2026-12-12T14:52:06Z"
        },
        "categories": [
          "With Something",
          "Dog",
          "Animal"
        ],
        "image_url": "https://coin-images.coingecko.com/coins/images/33566/large/dogwifhat.jpg?1702499428"
      }
    },
    {
      "id": "E6",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm/pools",
      "fetchedAt": "2026-12-12T14:53:17.837Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "EP2ib6dYdEeqD8MfE2ezHCxX3kP3K2eLKkirfPm5eyMx",
            "name": "$WIF / SOL",
            "dex": "raydium",
            "reserve_in_usd": 3253912.6665,
            "pool_created_at": "2023-11-20T20:10:04Z"
          },
          {
            "address": "D6NdKrKNQPmRZCCnG1GqXtF7MMoHB7qR6GU5TkG59Qz1",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 82306.0506,
            "pool_created_at": "2026-05-01T00:00:06Z"
          },
          {
            "address": "6YxMPqMWHVq6NNdfH2cgJFWjK6fwa5KUbixgszauenbP",
            "name": "wifout / $WIF",
            "dex": "raydium",
            "reserve_in_usd": 17680.8938,
            "pool_created_at": "2026-09-15T14:20:58Z"
          },
          {
            "address": "CN8M75cH57DuZNzW5wSUpTXtMrSfXBFScJoQxVCgAXes",
            "name": "$WIF / USDC",
            "dex": "orca",
            "reserve_in_usd": 6780.3461,
            "pool_created_at": "2023-12-10T19:43:03Z"
          },
          {
            "address": "6qgyDW4fHvpTAmfNZvPAuETEbVwRKFVAuuHfNzvEmPkY",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 10563.5394,
            "pool_created_at": "2023-12-11T23:23:03Z"
          },
          {
            "address": "9DiWkYmtqEpMD6JwpZDuhoNCnaSZKY4vycmYCZCfbZJ9",
            "name": "TICK / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2712.1069,
            "pool_created_at": "2026-12-11T17:00:04Z"
          },
          {
            "address": "A6cVoMU1Z7oRi9R774QarVxHUmHPQkxQfYVFGNQuAx2b",
            "name": "$WIF / SOL",
            "dex": "orca",
            "reserve_in_usd": 2430.8623,
            "pool_created_at": "2023-12-15T11:43:02Z"
          },
          {
            "address": "AishPhdJXUHpo3zg2gt5AVfdUg3MPmf8DV8FButvbRJ6",
            "name": "POPCAT / $WIF",
            "dex": "orca",
            "reserve_in_usd": 1912.612,
            "pool_created_at": "2024-08-20T11:15:05Z"
          },
          {
            "address": "5rxahS44QWDXbCvUvTvNyvSdS3NMTi6XEGnULEfQ1Xd4",
            "name": "$WIF / SOL",
            "dex": "meteora",
            "reserve_in_usd": 10558.7567,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "2os1rZFfN3qkr9WyGNXjCKLZ3i4RDGeqjMbRsp72gyia",
            "name": "Chuchu / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2342.5088,
            "pool_created_at": "2026-11-24T14:47:46Z"
          },
          {
            "address": "2h4mDzFMMsniycsTiPuTfif1FjPwXrjYVcDEpKmoGEMV",
            "name": "BURQA / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2475.4266,
            "pool_created_at": "2026-12-12T01:33:41Z"
          },
          {
            "address": "4mMDQ5kG9fFrBSQeedErsUoTBhY5KKnsKWGvenXRTwSy",
            "name": "$WIF / SOL 1%",
            "dex": "raydium-clmm",
            "reserve_in_usd": 1839.9925,
            "pool_created_at": "2024-02-08T02:04:35Z"
          },
          {
            "address": "D8mqR699iGyKicBWj68bL8D3CX6dNR7Qtah3yGkyPnGz",
            "name": "WIFXMAS / $WIF",
            "dex": "pump-fun",
            "reserve_in_usd": 2443.9404,
            "pool_created_at": "2026-11-22T03:09:26Z"
          },
          {
            "address": "56Ekyu6uBpTna3LR2qkjHjNbDNkCLWK2Lt3uWh7J2R8Z",
            "name": "Bonk / $WIF",
            "dex": "orca",
            "reserve_in_usd": 1559.5709,
            "pool_created_at": "2026-05-01T00:45:07Z"
          },
          {
            "address": "58oVxJHmvQoxL2GTCP9JrAYQt3PLJ8ApQwkZcjgmmSco",
            "name": "$WIF / USDC",
            "dex": "meteora",
            "reserve_in_usd": 2893.0523,
            "pool_created_at": "2024-03-20T03:23:17Z"
          },
          {
            "address": "8Ve9KtGNtLRxCQNAVfkHEP5GRZHjdj6BjB1RQFZewG6V",
            "name": "$WIF / SOL",
            "dex": "meteora",
            "reserve_in_usd": 3714.6952,
            "pool_created_at": "2024-03-19T03:11:43Z"
          },
          {
            "address": "AHHyKvih6HEwSXyp4955CKKfcxd2kCS2dZSJyRPUbMQL",
            "name": "FLY / $WIF",
            "dex": "raydium-clmm",
            "reserve_in_usd": 1001.9887,
            "pool_created_at": "2026-11-17T05:52:00Z"
          },
          {
            "address": "FiPv5JSMvzYHWVtShPcUj9C9oAN4BFrBy1yFzHo2f1M",
            "name": "Coinomi / $WIF",
            "dex": "orca",
            "reserve_in_usd": 2649.907,
            "pool_created_at": "2025-11-21T11:47:41Z"
          },
          {
            "address": "BWB9XA6Gic4iAsaQjX8ssszHLBX8CGurVm4sGWZa2nwb",
            "name": "SC / $WIF",
            "dex": "orca",
            "reserve_in_usd": 2080.8933,
            "pool_created_at": "2024-03-29T20:36:00Z"
          },
          {
            "address": "6SaMkkU1keE64sGWERDsJ84TZLqVCw2J22rzc7n21yzB",
            "name": "DFN / $WIF",
            "dex": "orca",
            "reserve_in_usd": 624.438,
            "pool_created_at": "2026-04-03T20:34:00Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:17.838Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 3412484.2480000015,
        "turnover": 0.18225022577725494,
        "watchlist_users": 118955,
        "top10_pct": 44.8823,
        "gt_score": 84.00000000000001,
        "return_30d_pct": -26.62669953458331,
        "sol_return_30d_pct": -30.126171512282006,
        "excess_return_pp": 3.499471977698697,
        "mc_fdv": 1,
        "history_days": 1096,
        "score": 95,
        "peer_category": "Meme",
        "peer_count": 20,
        "peer_median_market_cap_usd": 151966857.5,
        "peer_median_return_30d_pct": -27.92655,
        "coin_rank_in_category": 14
      }
    },
    {
      "id": "E7",
      "source": "coingecko",
      "endpoint": "/coins/markets?vs_currency=usd&category=meme-token&order=market_cap_desc&per_page=50&page=1&price_change_percentage=30d",
      "fetchedAt": "2026-12-12T14:53:17.838Z",
      "data": {
        "category_id": "meme-token",
        "category_name": "Meme",
        "listed": 50,
        "coin_rank_in_category": 14,
        "peers": [
          {
            "id": "dogecoin",
            "symbol": "doge",
            "market_cap": 7557413911,
            "price_change_percentage_30d": -27.9632
          },
          {
            "id": "shiba-inu",
            "symbol": "shib",
            "market_cap": 1918728963,
            "price_change_percentage_30d": -24.5949
          },
          {
            "id": "pepe",
            "symbol": "pepe",
            "market_cap": 1523636634,
            "price_change_percentage_30d": -18.2405
          },
          {
            "id": "memecore",
            "symbol": "m",
            "market_cap": 1273792346,
            "price_change_percentage_30d": -29.5022
          },
          {
            "id": "bianrensheng",
            "symbol": "币安人生",
            "market_cap": 477203818,
            "price_change_percentage_30d": -1.7004
          },
          {
            "id": "ape-and-pepe",
            "symbol": "apepe",
            "market_cap": 311623676,
            "price_change_percentage_30d": 20.3322
          },
          {
            "id": "official-trump",
            "symbol": "trump",
            "market_cap": 240070101,
            "price_change_percentage_30d": -33.514
          },
          {
            "id": "spx6900",
            "symbol": "spx",
            "market_cap": 220250208,
            "price_change_percentage_30d": -32.1985
          },
          {
            "id": "pudgy-penguins",
            "symbol": "pengu",
            "market_cap": 201218111,
            "price_change_percentage_30d": -47.6406
          },
          {
            "id": "bonk",
            "symbol": "bonk",
            "market_cap": 166980893,
            "price_change_percentage_30d": -28.3144
          },
          {
            "id": "floki",
            "symbol": "floki",
            "market_cap": 136952822,
            "price_change_percentage_30d": -30.3877
          },
          {
            "id": "binance-peg-dogecoin",
            "symbol": "doge",
            "market_cap": 123087345,
            "price_change_percentage_30d": -27.8899
          },
          {
            "id": "coco-2",
            "symbol": "coco",
            "market_cap": 114382072,
            "price_change_percentage_30d": -18.124
          },
          {
            "id": "yzy",
            "symbol": "yzy",
            "market_cap": 87928334,
            "price_change_percentage_30d": 2.187
          },
          {
            "id": "build-on",
            "symbol": "b",
            "market_cap": 81623264,
            "price_change_percentage_30d": -26.2974
          },
          {
            "id": "useless-3",
            "symbol": "useless",
            "market_cap": 76028230,
            "price_change_percentage_30d": -37.8853
          },
          {
            "id": "non-playable-coin",
            "symbol": "npc",
            "market_cap": 66912954,
            "price_change_percentage_30d": -36.8106
          },
          {
            "id": "dog-go-to-the-moon-rune",
            "symbol": "dog",
            "market_cap": 60982116,
            "price_change_percentage_30d": -15.3777
          },
          {
            "id": "cheems-token",
            "symbol": "cheems",
            "market_cap": 58413869,
            "price_change_percentage_30d": -22.0542
          },
          {
            "id": "fartcoin",
            "symbol": "fartcoin",
            "market_cap": 54794959,
            "price_change_percentage_30d": -50.2717
          }
        ]
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_coin",
      "detail": "id=dogwifcoin",
      "evidenceId": "E1",
      "ok": true,
      "ms": 500
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "exact coin id dogwifcoin",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A1: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 9
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      "evidenceId": "E3",
      "ok": true,
      "ms": 64
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=dogwifcoin points=1097",
      "evidenceId": "E4",
      "ok": true,
      "ms": 465
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      "evidenceId": "E5",
      "ok": true,
      "ms": 478
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm pools=20",
      "evidenceId": "E6",
      "ok": true,
      "ms": 569
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 95, rating Healthy",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "category=meme-token peers=20",
      "evidenceId": "E7",
      "ok": true,
      "ms": 0
    }
  ],
  "hash": "2229ff23236fb129ebb1ac292406f2c1151264728e85b72266730e7bb53864dc",
  "attribution": "Powered by CoinGecko API",
  "durationMs": 1369
}
```

</details>

### MOONCAT (mint): Risky 30.0, agentic mode

HTTP 200, waktu total 13.7 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "agentic",
  "agentsRun": [
    "A1",
    "A2",
    "A3"
  ],
  "query": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
  "asOf": "2026-12-12T09:51:13.987Z",
  "coin": {
    "coinId": null,
    "mint": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
    "name": "MOONCAT",
    "symbol": "MOONCAT",
    "image": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 68009.9714,
      "display": "$68.01K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "The liquidity depth of $68,009.97 is below the $100,000 threshold required for a higher safety score (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The mint authority is revoked, which prevents the creation of new tokens and protects against supply inflation (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "The freeze authority is revoked, ensuring that holders cannot have their assets locked by the contract creator (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 34.5991,
      "display": "34.60%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The top 10 holders control 34.60% of the supply, indicating a moderate concentration of ownership (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 58.44155844155844,
      "display": "58.4",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "The GeckoTerminal trust score of 58.4 reflects a moderate level of community and technical reliability (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 30,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "The coin has a Keelscore of 30, which indicates its overall health and safety rating according to the platform's internal metrics.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The top 10 holders control 34.5991% of the supply, reflecting the level of token concentration among the largest addresses.",
      "evidenceIds": [
        "E-calc"
      ]
    },
    {
      "text": "The asset maintains a liquidity level of 68009.9714 USD, representing the available depth for trading.",
      "evidenceIds": [
        "E-calc"
      ]
    }
  ],
  "counterArgument": "Despite the low liquidity and missing historical data, the token has successfully mitigated the most severe rug-pull risks by revoking both mint and freeze authorities (E3). Furthermore, the top-10 holder concentration of 34.60% is relatively healthy for a low-liquidity asset, suggesting that the supply is not overwhelmingly dominated by a single entity compared to many peer tokens (E1).",
  "selfChecks": [
    "Verify the current liquidity depth on GeckoTerminal to ensure it has not dropped below $68,009.97.",
    "Check the 'Holders' tab on a Solana block explorer to confirm the top 10 share remains near 34.60%.",
    "Confirm on Solscan that the Mint Authority and Freeze Authority fields are still set to 'None'.",
    "Monitor the 24h volume to see if it begins to exceed the total liquidity, which could indicate wash trading."
  ],
  "rejected": [
    {
      "agent": "A2",
      "text": "The coin achieved a GT score of 58.44155844155844, a component of its technical evaluation.",
      "why": "numbers not found in cited evidence: 58.44155844155844"
    }
  ],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/info",
      "fetchedAt": "2026-12-12T09:51:14.434Z",
      "data": {
        "address": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
        "name": "MOONCAT",
        "symbol": "MOONCAT",
        "coingecko_coin_id": null,
        "gt_score": 58.44155844155844,
        "gt_score_details": {
          "pool": 25.714,
          "transaction": 80,
          "creation": 0,
          "info": 60,
          "holders": 78.75
        },
        "mint_authority": null,
        "freeze_authority": null,
        "holders": {
          "count": 3269,
          "distribution_percentage": {
            "top_10": "34.5991",
            "11_20": "13.1042",
            "21_40": "13.5644",
            "rest": "38.7323"
          },
          "last_updated": "2026-12-12T09:50:33Z"
        },
        "categories": [
          "Urban Dictionary"
        ],
        "image_url": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T09:51:15.912Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797068990000,
          57.72157408360141
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH, jsonParsed)",
      "fetchedAt": "2026-12-12T09:51:16.104Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "982793335242676",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/pools",
      "fetchedAt": "2026-12-12T09:51:16.321Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "1EZ9JtLTgvYYSqkYsmT2ai5EWrd4Ua7Ea7ADy2nN3PH",
            "name": "MOONCAT / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 38145.8707,
            "pool_created_at": "2026-12-11T01:02:09Z"
          },
          {
            "address": "AcRh3NSzDaSbEKbN5J47AaEN65UK5TCrchy1ioztKdMs",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 624.4413,
            "pool_created_at": "2026-12-11T01:26:47Z"
          },
          {
            "address": "9UHocp4pUd4RyoBUgtyP2PYFbFM59F3EAR1yor23moqt",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1491.267,
            "pool_created_at": "2026-12-11T02:03:42Z"
          },
          {
            "address": "HNusqaRaJrvPA1Z7pzC6Rqjo3HTBzby1dBbdiJ1W8A3R",
            "name": "MOONCAT / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 769.1667,
            "pool_created_at": "2026-12-11T01:06:12Z"
          },
          {
            "address": "D2pUwfp6SMcGxaSbaHrWzbsCPakJNvF2ABZzqH4gWk9H",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 848.8152,
            "pool_created_at": "2026-12-11T01:05:32Z"
          },
          {
            "address": "2WLeDGv9Huj37agDc33hZ9iXWFPsXR8H3HFTsKF9Ykq6",
            "name": "MOONCAT / SOL",
            "dex": "orca",
            "reserve_in_usd": 141.7998,
            "pool_created_at": "2026-12-11T08:22:03Z"
          },
          {
            "address": "6BdsRuNRc7q8bDk6bRUFY1gJYmJHq5vkZPrxWDF18JKz",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 366.7827,
            "pool_created_at": "2026-12-11T02:42:39Z"
          },
          {
            "address": "3NnDFtxhNRka6kcrg1vKsk4Q11XQt3WvZ8oQoNL7gNRb",
            "name": "moondog / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 834.5617,
            "pool_created_at": "2026-12-11T01:18:26Z"
          },
          {
            "address": "5GRKDrSzQChUJteyGCR3GpiLxotysR6WMpaJDUmJRAH3",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 203.1528,
            "pool_created_at": "2026-12-11T01:31:08Z"
          },
          {
            "address": "3teFm2TtZfuEuSAuiwhohdSyHdEja2kgFFz1NbL9Vdi6",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 1174.6751,
            "pool_created_at": "2026-12-11T01:15:27Z"
          },
          {
            "address": "8B5vAj5TgNR2n6Disk5NKwxLUapTtgX5ba9SPJ5z7qfo",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 517.8316,
            "pool_created_at": "2026-12-11T01:28:37Z"
          },
          {
            "address": "3yqSgz2TCv3rX6FXoesMq4gkTiEweG86z7KWHVpm8jTW",
            "name": "ABTC / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 991.1037,
            "pool_created_at": "2026-12-11T01:43:19Z"
          },
          {
            "address": "3UEm5U2x9FDuDiPeSqYGKxApQdyxuXxXvyjHHeZMpddm",
            "name": "MOONPEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 2512.0919,
            "pool_created_at": "2026-12-11T01:10:06Z"
          },
          {
            "address": "Aho3JvoJoEfmB9HdwUkbuaWLYUmypJsqsFmQDRxAc1CV",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 960.5557,
            "pool_created_at": "2026-12-11T01:18:29Z"
          },
          {
            "address": "9rx3QTYeaMtPxETVWWtT3N6zgX4dTjwYCPrvSWjVHQsu",
            "name": "PEPE / MOONCAT",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 0.648,
            "pool_created_at": "2026-12-11T06:22:19Z"
          },
          {
            "address": "FY1UZv8B9vEmkyZ8BQczFoV88gDAdtRU1erA9BdRFtE3",
            "name": "MOONCUPSEY / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 5123.5299,
            "pool_created_at": "2026-12-11T01:09:54Z"
          },
          {
            "address": "4BHnREe2Q2JqS7uCNTyvSrZh9qJGYh7aVsvbZ2Wyo4Yw",
            "name": "MI / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3826.5067,
            "pool_created_at": "2026-12-11T01:10:44Z"
          },
          {
            "address": "CrbisEYYXaYpgAGPkaBbFsiocJjMRNxdESNghitfeHh2",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3245.0136,
            "pool_created_at": "2026-12-11T01:09:41Z"
          },
          {
            "address": "5rJF3p4eN4jxrvaMynPpvDhCf26B81Roxfv6MwBJrHUg",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3197.438,
            "pool_created_at": "2026-12-11T01:20:46Z"
          },
          {
            "address": "C7dQWAptBWfftaiNPQCBQcnk8TXFz6ZSEqk3tF4SoyFq",
            "name": "pepecoin / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3034.7193,
            "pool_created_at": "2026-12-11T01:58:22Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T09:51:20.886Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 68009.9714,
        "top10_pct": 34.5991,
        "gt_score": 58.44155844155844,
        "score": 30
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E1",
      "ok": true,
      "ms": 447
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1474,
      "detail": "gemini-3-flash-preview · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 4
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E3",
      "ok": true,
      "ms": 195
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 413
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 4565,
      "detail": "gemini-3-flash-preview · answer (58 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 30, rating Risky",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 1073,
      "detail": "gemini-3-flash-preview · calls: get_category_peers"
    },
    {
      "agent": "A2",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    },
    {
      "agent": "A2",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 1949,
      "detail": "gemini-3-flash-preview · answer (608 chars)"
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A2",
      "kind": "gate",
      "name": "number gate",
      "detail": "rejected: numbers not found in cited evidence: 58.44155844155844",
      "ok": false
    },
    {
      "agent": "A3",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 3739,
      "detail": "gemini-3-flash-preview · answer (2175 chars)"
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (2 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (0 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    },
    {
      "agent": "A3",
      "kind": "gate",
      "name": "number gate",
      "detail": "accepted (1 numbers checked)",
      "ok": true
    }
  ],
  "hash": "265c452d1897697b6b5bf5838f016ea3087f9ad18635c1d62059fc163c3a9bbc",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 13662
}
```

</details>

### MOONCAT (mint): Risky 30.0, partial mode (same score as agentic)

HTTP 200, waktu total 2.7 dtk

<details>
<summary>Buka respons lengkap</summary>

```json
{
  "version": "keelscore/v1",
  "mode": "partial",
  "agentsRun": [
    "A1"
  ],
  "query": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
  "asOf": "2026-12-12T14:53:13.817Z",
  "coin": {
    "coinId": null,
    "mint": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
    "name": "MOONCAT",
    "symbol": "MOONCAT",
    "image": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d",
    "categories": [],
    "priceUsd": null,
    "marketCapUsd": null
  },
  "indicators": [
    {
      "id": "D1a",
      "dimension": "Market",
      "name": "Liquidity depth",
      "value": 68492.91819999999,
      "display": "$68.49K",
      "score": 0,
      "rule": "100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below (got 0)",
      "evidenceIds": [
        "E4",
        "E-calc"
      ],
      "available": true,
      "reason": "Liquidity depth is $68.49K, which scores 0 under the rule \"100 if pool reserves >= $1,000,000; 50 if >= $100,000; 0 below\" (E4, E-calc)."
    },
    {
      "id": "D1b",
      "dimension": "Market",
      "name": "Turnover (24h volume / market cap)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D1c",
      "dimension": "Market",
      "name": "Investor attention (watchlist users)",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D2a",
      "dimension": "Onchain safety",
      "name": "Mint authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Mint authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2b",
      "dimension": "Onchain safety",
      "name": "Freeze authority revoked",
      "value": "revoked",
      "display": "revoked",
      "score": 100,
      "rule": "100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky) (got 100)",
      "evidenceIds": [
        "E3",
        "E-calc"
      ],
      "available": true,
      "reason": "Freeze authority revoked is revoked, which scores 100 under the rule \"100 if revoked (null, or moved to an address no one can sign for); 0 if set, which is a knockout (rating Risky)\" (E3, E-calc)."
    },
    {
      "id": "D2c",
      "dimension": "Onchain safety",
      "name": "Top-10 holder share",
      "value": 35.7199,
      "display": "35.72%",
      "score": 50,
      "rule": "100 if <= 30%; 50 if <= 50%; 0 above 50% (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "Top-10 holder share is 35.72%, which scores 50 under the rule \"100 if <= 30%; 50 if <= 50%; 0 above 50%\" (E1, E-calc)."
    },
    {
      "id": "D2d",
      "dimension": "Onchain safety",
      "name": "GeckoTerminal trust score",
      "value": 58.44155844155844,
      "display": "58.4",
      "score": 50,
      "rule": "100 if >= 70; 50 if >= 40; 0 below (got 50)",
      "evidenceIds": [
        "E1",
        "E-calc"
      ],
      "available": true,
      "reason": "GeckoTerminal trust score is 58.4, which scores 50 under the rule \"100 if >= 70; 50 if >= 40; 0 below\" (E1, E-calc)."
    },
    {
      "id": "D3a",
      "dimension": "Performance",
      "name": "30-day return vs SOL",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [
        "E2"
      ],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3b",
      "dimension": "Tokenomics",
      "name": "Market cap / FDV",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    },
    {
      "id": "D3c",
      "dimension": "Resilience",
      "name": "Days of price history",
      "value": null,
      "display": "data not available",
      "score": 0,
      "rule": "data not available, scored 0",
      "evidenceIds": [],
      "available": false,
      "reason": "data not available; scored 0."
    }
  ],
  "score": 30,
  "outlook": "Risky",
  "knockout": false,
  "findings": [
    {
      "text": "Its Solana pools hold $68.49K in reserves in total.",
      "evidenceIds": [
        "E4",
        "E-calc"
      ]
    },
    {
      "text": "The ten largest holders own 35.72% of the supply.",
      "evidenceIds": [
        "E1",
        "E-calc"
      ]
    }
  ],
  "counterArgument": "The score of 30 may understate the coin: it scores 100 on D2a mint authority revoked, D2b freeze authority revoked, and indicators marked unavailable count as 0, which pulls the mean down even when the missing data says nothing bad. Its weak points are D1a liquidity depth, D1b turnover (24h volume / market cap), D1c investor attention (watchlist users), D3a 30-day return vs sol, D3b market cap / fdv, D3c days of price history.",
  "selfChecks": [
    "Open the mint on a block explorer (https://explorer.solana.com/address/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH) and confirm the mint and freeze authority yourself.",
    "Look at the pools on GeckoTerminal (https://www.geckoterminal.com/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH) to see where liquidity sits and whether it is locked.",
    "Check the top holders list for exchange wallets versus team or unknown wallets before trusting the concentration figure."
  ],
  "rejected": [],
  "crossChecks": [
    {
      "name": "mint authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    },
    {
      "name": "freeze authority: CoinGecko vs Solana RPC",
      "ok": true,
      "detail": "CoinGecko reports null, Solana RPC reports null (revoked)"
    }
  ],
  "evidence": [
    {
      "id": "E1",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/info",
      "fetchedAt": "2026-12-12T14:53:14.205Z",
      "data": {
        "address": "HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
        "name": "MOONCAT",
        "symbol": "MOONCAT",
        "coingecko_coin_id": null,
        "gt_score": 58.44155844155844,
        "gt_score_details": {
          "pool": 25.714,
          "transaction": 80,
          "creation": 0,
          "info": 60,
          "holders": 78.75
        },
        "mint_authority": null,
        "freeze_authority": null,
        "holders": {
          "count": 3202,
          "distribution_percentage": {
            "top_10": "35.7199",
            "11_20": "12.8687",
            "21_40": "14.216",
            "rest": "37.1954"
          },
          "last_updated": "2026-12-12T14:51:58Z"
        },
        "categories": [
          "Urban Dictionary"
        ],
        "image_url": "https://assets.geckoterminal.com/8xe85ub5rkyoua8stvci080tz52d"
      }
    },
    {
      "id": "E2",
      "source": "coingecko",
      "endpoint": "/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily",
      "fetchedAt": "2026-12-12T14:53:14.985Z",
      "data": {
        "length": 2439,
        "first": [
          1586476800000,
          0.7437452104269077
        ],
        "at30": [
          1794441600000,
          83.24287362653438
        ],
        "last": [
          1797087090000,
          58.164982746052466
        ],
        "note": "trimmed to the points used: first, the last point at or before 30 days ago, and last; length = original number of daily points"
      }
    },
    {
      "id": "E3",
      "source": "solana-rpc",
      "endpoint": "getAccountInfo(HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH, jsonParsed)",
      "fetchedAt": "2026-12-12T14:53:15.039Z",
      "data": {
        "mintAuthority": null,
        "freezeAuthority": null,
        "supply": "982792552584295",
        "decimals": 6,
        "owner": "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"
      }
    },
    {
      "id": "E4",
      "source": "coingecko",
      "endpoint": "/onchain/networks/solana/tokens/HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH/pools",
      "fetchedAt": "2026-12-12T14:53:15.368Z",
      "data": {
        "count": 20,
        "pools": [
          {
            "address": "1EZ9JtLTgvYYSqkYsmT2ai5EWrd4Ua7Ea7ADy2nN3PH",
            "name": "MOONCAT / WBTC",
            "dex": "pumpswap",
            "reserve_in_usd": 38254.7838,
            "pool_created_at": "2026-12-11T01:02:09Z"
          },
          {
            "address": "9UHocp4pUd4RyoBUgtyP2PYFbFM59F3EAR1yor23moqt",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 1519.1857,
            "pool_created_at": "2026-12-11T02:03:42Z"
          },
          {
            "address": "AcRh3NSzDaSbEKbN5J47AaEN65UK5TCrchy1ioztKdMs",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 423.0422,
            "pool_created_at": "2026-12-11T01:26:47Z"
          },
          {
            "address": "D2pUwfp6SMcGxaSbaHrWzbsCPakJNvF2ABZzqH4gWk9H",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 1257.3117,
            "pool_created_at": "2026-12-11T01:05:32Z"
          },
          {
            "address": "HNusqaRaJrvPA1Z7pzC6Rqjo3HTBzby1dBbdiJ1W8A3R",
            "name": "MOONCAT / SOL",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 646.1847,
            "pool_created_at": "2026-12-11T01:06:12Z"
          },
          {
            "address": "3NnDFtxhNRka6kcrg1vKsk4Q11XQt3WvZ8oQoNL7gNRb",
            "name": "moondog / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 866.4814,
            "pool_created_at": "2026-12-11T01:18:26Z"
          },
          {
            "address": "6BdsRuNRc7q8bDk6bRUFY1gJYmJHq5vkZPrxWDF18JKz",
            "name": "MOONCAT / USDC",
            "dex": "meteora-dlmm-pro",
            "reserve_in_usd": 55.3528,
            "pool_created_at": "2026-12-11T02:42:39Z"
          },
          {
            "address": "2WLeDGv9Huj37agDc33hZ9iXWFPsXR8H3HFTsKF9Ykq6",
            "name": "MOONCAT / SOL",
            "dex": "orca",
            "reserve_in_usd": 142.9574,
            "pool_created_at": "2026-12-11T08:22:03Z"
          },
          {
            "address": "5GRKDrSzQChUJteyGCR3GpiLxotysR6WMpaJDUmJRAH3",
            "name": "MOONCAT / SOL",
            "dex": "meteora",
            "reserve_in_usd": 204.9262,
            "pool_created_at": "2026-12-11T01:31:08Z"
          },
          {
            "address": "3teFm2TtZfuEuSAuiwhohdSyHdEja2kgFFz1NbL9Vdi6",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 1184.9294,
            "pool_created_at": "2026-12-11T01:15:27Z"
          },
          {
            "address": "3yqSgz2TCv3rX6FXoesMq4gkTiEweG86z7KWHVpm8jTW",
            "name": "ABTC / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 999.7556,
            "pool_created_at": "2026-12-11T01:43:19Z"
          },
          {
            "address": "8B5vAj5TgNR2n6Disk5NKwxLUapTtgX5ba9SPJ5z7qfo",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 522.3521,
            "pool_created_at": "2026-12-11T01:28:37Z"
          },
          {
            "address": "Aho3JvoJoEfmB9HdwUkbuaWLYUmypJsqsFmQDRxAc1CV",
            "name": "PEPE / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 968.3694,
            "pool_created_at": "2026-12-11T01:18:29Z"
          },
          {
            "address": "9rx3QTYeaMtPxETVWWtT3N6zgX4dTjwYCPrvSWjVHQsu",
            "name": "PEPE / MOONCAT",
            "dex": "meteora-damm-v2",
            "reserve_in_usd": 0.6297,
            "pool_created_at": "2026-12-11T06:22:19Z"
          },
          {
            "address": "FY1UZv8B9vEmkyZ8BQczFoV88gDAdtRU1erA9BdRFtE3",
            "name": "MOONCUPSEY / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 5165.2076,
            "pool_created_at": "2026-12-11T01:09:54Z"
          },
          {
            "address": "4BHnREe2Q2JqS7uCNTyvSrZh9qJGYh7aVsvbZ2Wyo4Yw",
            "name": "MI / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3857.6337,
            "pool_created_at": "2026-12-11T01:10:44Z"
          },
          {
            "address": "CrbisEYYXaYpgAGPkaBbFsiocJjMRNxdESNghitfeHh2",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3271.4104,
            "pool_created_at": "2026-12-11T01:09:41Z"
          },
          {
            "address": "5rJF3p4eN4jxrvaMynPpvDhCf26B81Roxfv6MwBJrHUg",
            "name": "MOONDOG / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3225.3501,
            "pool_created_at": "2026-12-11T01:20:46Z"
          },
          {
            "address": "C7dQWAptBWfftaiNPQCBQcnk8TXFz6ZSEqk3tF4SoyFq",
            "name": "pepecoin / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 3061.211,
            "pool_created_at": "2026-12-11T01:58:22Z"
          },
          {
            "address": "52W5dTVvVJxQXjrWotPUe96ifXpNCiTXik8KEKVMzUZz",
            "name": "MH / MOONCAT",
            "dex": "pump-fun",
            "reserve_in_usd": 2865.8433,
            "pool_created_at": "2026-12-11T01:20:11Z"
          }
        ]
      }
    },
    {
      "id": "E-calc",
      "source": "computed",
      "endpoint": "computed:indicators",
      "fetchedAt": "2026-12-12T14:53:16.187Z",
      "data": {
        "note": "values computed by code from the cited evidence",
        "liquidity_usd": 68492.91819999999,
        "top10_pct": 35.7199,
        "gt_score": 58.44155844155844,
        "score": 30
      }
    }
  ],
  "trace": [
    {
      "agent": "code",
      "kind": "info",
      "name": "mode",
      "detail": "agentic (gemini-3.5-flash)",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_onchain_token",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E1",
      "ok": true,
      "ms": 388
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "resolve",
      "detail": "mint has no CoinGecko coin id; onchain data only",
      "ok": true
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 1",
      "ok": true,
      "ms": 778,
      "detail": "gemini-3.5-flash-lite · calls: get_market_chart, get_pools, read_solana_mint"
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_market_chart",
      "detail": "id=solana points=2439",
      "evidenceId": "E2",
      "ok": true,
      "ms": 2
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "read_solana_mint",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH",
      "evidenceId": "E3",
      "ok": true,
      "ms": 55
    },
    {
      "agent": "A1",
      "kind": "tool",
      "name": "get_pools",
      "detail": "mint=HrXVHg2C2ckdaKtVL9N1Ls8BjTi5v9gkV4XhXErcETCH pools=20",
      "evidenceId": "E4",
      "ok": true,
      "ms": 385
    },
    {
      "agent": "A1",
      "kind": "llm",
      "name": "step 2",
      "ok": true,
      "ms": 819,
      "detail": "gemini-3.5-flash-lite · answer (49 chars)"
    },
    {
      "agent": "A1",
      "kind": "gate",
      "name": "inputs complete",
      "detail": "all indicator inputs present",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "score",
      "detail": "SAW mean 30, rating Risky",
      "ok": true
    },
    {
      "agent": "code",
      "kind": "info",
      "name": "deterministic fallback",
      "detail": "A2: gemini-3.5-flash: http 429; gemini-3-flash-preview: http 429; gemini-3.5-flash-lite: http 429; finishing deterministically",
      "ok": false
    },
    {
      "agent": "code",
      "kind": "tool",
      "name": "get_category_peers",
      "detail": "no category",
      "ok": false,
      "ms": 0
    }
  ],
  "hash": "1b462f8fe41d08249a745d9e82e94ca55f6c560ae6c4c213711379d9f7d057ae",
  "attribution": "Powered by CoinGecko API",
  "model": "gemini-3.5-flash",
  "durationMs": 2636
}
```

</details>
