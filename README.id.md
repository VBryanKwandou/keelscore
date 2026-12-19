# Keelscore

| Video demo (1:39) | Aplikasi | Repo |
|---|---|---|
| https://x.com/nayrbryanGaming/status/2132023017970815481 | https://keelscore.vercel.app | https://github.com/VBryanKwandou/keelscore |

**Periksa lunasnya sebelum memegang koinnya.**

[English](README.md) · Bahasa Indonesia

Keelscore memeriksa kesehatan dan keamanan token Solana. Tempel nama koin, id CoinGecko, atau alamat mint Solana. Tiga agen AI mengumpulkan data CoinGecko dan Solana lalu membandingkan koin itu dengan kategorinya. Setelah itu kode dengan aturan tetap memberi nilai pada sepuluh pemeriksaan (0, 50, atau 100) dan merangkumnya menjadi satu peringkat: **Healthy** (sehat), **Caution** (waspada), atau **Risky** (berisiko). Setiap angka di laporan tertaut ke respons API mentah asalnya. Hash laporan bisa Anda catat di Solana devnet dengan dompet sendiri, sehingga siapa pun bisa membuktikan peringkat itu tidak diubah belakangan.

Keelscore menilai kondisi token saat ini. Keelscore **tidak** meramal harga, dan backtest proyek ini, yang diterbitkan utuh, menunjukkan mengapa klaim seperti itu tidak boleh dibuat.

Label peringkat di aplikasi tetap memakai bahasa Inggris (Healthy, Caution, Risky) agar sama dengan hash laporan dan memo di Solana.

**Aplikasi live:** https://keelscore.vercel.app


## 1. Mulai cepat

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

## 2. Konfigurasi

Semua pengaturan berupa variabel lingkungan, dibaca dari `.env.local` saat pengembangan dan dari pengaturan host saat produksi. `.env.local` tidak masuk git.

| Variabel | Wajib | Bawaan | Fungsi |
|---|---|---|---|
| `COINGECKO_API_KEY` | ya | tidak ada | Key CoinGecko Pro API. Hanya dipakai di server, dikirim lewat header `x-cg-pro-api-key`. Tidak pernah dikirim ke browser dan dihapus dari setiap path endpoint yang disimpan sebagai bukti. |
| `GEMINI_API_KEY` | tidak | tidak ada | Menjalankan tiga agen di model Gemini flash-lite. |
| `GEMINI_MODEL` | tidak | `gemini-3.5-flash-lite` | Model pertama yang dicoba agen. |
| `GROQ_API_KEY` | tidak | tidak ada | Penyedia kedua, dipakai saat semua model Gemini gagal (tagihan, kuota, gangguan). Tanpa kedua key ini aplikasi memakai jalur deterministik dan tetap menghasilkan laporan lengkap dengan skor yang sama. |
| `GROQ_MODEL` | tidak | `openai/gpt-oss-120b` | Model yang dipakai di Groq. |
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

## 3. Peran CoinGecko API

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

**Token tanpa halaman koin di CoinGecko.** Banyak token Solana baru sudah punya data onchain (pool, pemegang, `gt_score`) tetapi belum punya halaman koin. Keelscore lalu menilai dari data onchain saja; pemeriksaan pasar yang butuh halaman koin bernilai 0 dengan alasan "data not available". Analisis MOONCAT dan Trump Accounts di [bagian 20](docs/README-full.id.md#20-analisis-nyata-12-desember-2026) menunjukkan hal ini.

**Pemakaian kredit.** Satu analisis biasanya memanggil CoinGecko 7 sampai 9 kali. Respons di-cache 60 detik per URL.

---

## 4. Peran Solana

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

## 5. Rubrik dan rumus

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

## 6. Batas uji balik: skor ini tidak meramal harga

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

**Batasan.** Bias survivorship (koin mati keluar dari kategori), empat tanggal pembentukan, horizon 90 hari, 3 dari 10 indikator. Jalankan ulang dengan `npm run backtest`; angka lengkap di [docs/04-backtest.md](docs/04-backtest.md) dan `/api/backtest`.

---

## 7. Agen pemantau yang jalan sendiri

Tanpa ada yang menempel mint. Setiap 6 jam GitHub Actions (`.github/workflows/watch.yml`) menjalankan `scripts/watch.mjs`. Skrip itu mengirim setiap koin di `watch/watchlist.json` ke `/api/analyze` yang sama: tiga agen yang sama, skor dari kode yang sama, gerbang angka yang sama. Hasilnya dibandingkan dengan `watch/state.json`.

- Brief hanya ditulis ketika rating berubah atau knockout mint/freeze muncul. Brief memuat alasan, id bukti, dan kalimat agen yang ditolak gerbang angka.
- Setiap run, termasuk yang tenang, ditambahkan ke `watch/runs.jsonl` lalu di-commit, jadi riwayatnya bisa diaudit.
- Kalau agennya berhenti (tidak ada model yang menjawab) atau hidup lagi, pemantau menulis brief kesehatan beserta sebabnya. Ratingnya tetap berlaku, karena semua skor dihitung kode.
- Analisis yang gagal dicatat sebagai error; state lama dipertahankan dan tidak ada angka yang ditebak.
- Pengiriman opsional ke Discord (`DISCORD_WEBHOOK_URL`) atau Telegram (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) lewat secret repo.
- Halaman https://keelscore.vercel.app/watch menampilkan run terakhir dan brief terbaru langsung dari file di repo.

Jalankan sendiri: `node scripts/watch.mjs` (memakai app live; `KEELSCORE_URL` untuk mengganti target).

## 8. Atribusi

Data powered by CoinGecko (logo resmi, tertaut ke https://www.coingecko.com/en/api) di hero, kepala laporan, dan footer. On-chain market data powered by CoinGecko API. Bacaan otoritas mint dan freeze berasal dari RPC Solana, bukan CoinGecko.

## 9. Tangkapan layar

| Beranda | Laporan | Ponsel | Knockout |
|---|---|---|---|
| ![Beranda](docs/screenshots/home-light.png) | ![Laporan](docs/screenshots/report.png) | ![Ponsel](docs/screenshots/mobile.png) | ![Knockout](docs/screenshots/report-knockout.png) |

## 10. Dibangun selama hackathon

Seluruh Keelscore dibangun mulai Desember 2026 untuk track AI Agents; ini bukan proyek lama. Riwayat commit ada di repo ini.

## 11. Dokumentasi lengkap

Referensi API HTTP, isi laporan per kolom, cara kerja agen, gerbang angka, hash, langkah devnet, dasar ilmiah, tes, dan lampiran respons API mentah ada di [docs/README-full.id.md](docs/README-full.id.md). Dokumen lain: [docs/](docs/).
