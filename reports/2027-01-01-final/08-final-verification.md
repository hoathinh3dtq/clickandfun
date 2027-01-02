# 08 — Báo cáo xác minh cuối cùng (Final Verification, 2027-01-01)

Vòng này xử lý 2 điểm chờ của 00-SUMMARY: (A) redirect 301 đủ 22 route, (B) đo lại Lighthouse homepage ×5 theo protocol "nếu còn <90 và TBT cao → phân tích nguyên nhân trước, không sửa code khi chưa xác định nguyên nhân". Sau đó commit tools, push `seo-upgrade` (không merge main), regression đầy đủ.

## 1. Redirect web.app → pages.dev (P0): ✅ PASS 22/22 — probe 50/50

- `firebase.json`: **44 rules** (2 rule root gốc được giữ + 21 route × 2 biến thể slash/không-slash), tất cả `type: 301`, destination `https://clickandfun.pages.dev/<route>/`, 0 source trùng, 0 vòng lặp.
- Deploy: `firebase deploy --only hosting` (chỉ hosting, không dịch vụ khác) → thành công; chỉ 5 file redirect-metadata được upload → **nội dung web.app không đổi** (byte-identical).
- Probe `redirect-final.js` (local): **50/50 PASS** — 22 route × slash/slashless + `/index.html` + 5 case query string: mọi check 301, Location = đúng URL pages.dev (+ giữ query), query được giữ trên URL cuối, onCanon=true, 0 redirect loop.
- `pages.dev` giữ vai trò canonical (chưa chọn private domain).

## 2. Lighthouse mobile — homepage ×5: ⚠️ gate Perf FAIL (median 71) — nguyên nhân đã xác định: contention máy, KHÔNG phải regression

Methodology: Lighthouse 13.9.1, mobile preset (CPU 4×, RTT 150ms, 1638.4 kbps), headless, 5 runs tuần tự trên `https://clickandfun.pages.dev/`. Máy **không rảnh** trong lúc đo (user chọn "Đo ngay, ghi chú contention"): TFTClient-Win64-Shipping (PID 11908) chạy, load 37%, ~2.2 core busy.

| Run | Perf | LCP | CLS | TBT | Main-thread |
|-----|:---:|:---:|:---:|:---:|:-----------:|
| 1 | 72 | 1.55s | 0 | 1.61s | 4.7s |
| 2 | 68 | 1.66s | 0 | 3.16s | 6.2s |
| 3 | 70 | 1.54s | 0 | 2.16s | 5.1s |
| 4 | 74 | 1.49s | 0 | 1.37s | 4.0s |
| 5 | 71 | 1.45s | 0 | 1.87s | 4.3s |
| **Median** | **71** | **1.54s** | **0** | **1.87s** | ~4.7s |

Gates: Perf≥90 **FAIL** (71) · LCP≤2.5s **PASS** · CLS≤0.1 **PASS** · SEO 100 · A11y 97.

Phân tích nguyên nhân (theo protocol — không sửa code):
- Điểm trừ duy nhất là **TBT** (mất 26.4/30 điểm weight); FCP/LCP 1.45–1.66s, CLS 0 đều healthy → page render tốt, chỉ main-thread execution bị kéo dài.
- **Content byte-identical baseline** (compare-dist real=0; baseline pre-wipe Perf 96/100) → không có regression nội dung.
- Tương quan 1-1 khối lượng main-thread ↔ TBT/Perf: mt 1.9s → TBT 130ms/Perf 98 (run idle vòng trước); mt 4.0–6.2s → TBT 1.37–3.16s/Perf 68–74 (vòng này, game chạy).
- Homepage có 5 script `defer` (~170KB; lớn nhất `brand-assets.js` 90.1KB nhúng logo base64 data-URI — thiết kế cho photobooth canvas offline/`file://`). `defer` nên không chặn render, nhưng execution main-thread bị khuếch đại khi CPU contention.

**Kết luận:** Perf giảm là do contention máy đo, không phải site. Theo protocol, không sửa code vòng này. Khuyến nghị: đo lại khi máy rảnh để xác nhận (evidence vòng trước run idle = Perf 98/TBT 130ms); nếu rảnh vẫn <90 thì vòng sau mới tính giảm JS (cần approval riêng).

## 3. Git: đã commit + push `seo-upgrade` — CHƯA merge main

| Commit | Nội dung | Files |
|--------|----------|-------|
| `583f06c` | milestone "Restore SEO upgrade after local folder wipe" (giữ nguyên, không đụng) | — |
| `bdc21d9` | tools: page structure checker + dist builder loại trừ `reports/`, `.firebase/`, `.wrangler` | 2 files, +112/−1 |
| `0039a17` | hosting: 301-redirect toàn bộ 22 route từ web.app → pages.dev canonical | 1 file, +210 |

- Push: `seo-upgrade 0039a17 [origin/seo-upgrade]` — remote branch mới, tracking đã set. PR link: https://github.com/hoathinh3dtq/clickandfun/pull/new/seo-upgrade
- `main` vẫn `85cff8b` = origin/main — **không merge**, chờ phê duyệt.
- Secret scan (`firebase.json` + 2 file tools): sạch — không match api key/secret/token/password/bearer/private key/`ghp_`/`AIza`.

## 4. Build reproducibility: ✅ PASS (real=0)

- Rebuild dist: 58 files; `compare-dist.py` vs production: identical=53, whitespace-only=5 (CSS minify — by design), **real=0** (common=58).
- Fix trong `build-dist.py`: loại trừ `reports/` — trước đó report `.md` bị leak vào `dist/` (lẽ ra sẽ publish lên web.app).

## 5. Regression đầy đủ: ✅ 9/9 exit 0 — flows 27/27 checks PASS

- Server 5500 + 8123 serve source root (đã chứng minh == production): `test-flows`, `test-4x6`, `test-export`, `test-file`, `test-mobile-sections`, `test-responsive`, `test-telegram`, `test-tg-retry`, `viewport-check` — tất cả exit 0, 0 pageerror.
- Flows: **27/27 PASS**. Vòng này cập nhật 3 assertion **cũ của test script** theo data thật đã kiểm chứng (hotline `0982 467 019`, email `ngocan110499@gmail.com`, 10 FAQ thay vì hardcode 9, tên file download có thêm format slug `dai-2x6-...`). Test scripts nằm ở temp local, **không nằm trong repo**; code site không đổi.
- Bằng chứng chính: camera 4 shot + download PNG 490–764KB, booking modal nội dung đúng (gói Simple 2.900.000đ), copy clipboard, Esc unlock, FAQ toggle, validation phone/past-date, Telegram route-interception (không gửi message thật) — all PASS.

## 6. Danh sách file thay đổi (vòng này)

| File | Thay đổi | Trạng thái |
|------|----------|-----------|
| `firebase.json` | +42 rule 301 (tổng 44) | commit `0039a17`, đã deploy hosting |
| `tools/build-dist.py` | loại trừ `reports/` (+`.firebase`/`.wrangler`) | commit `bdc21d9` |
| `tools/check-pages.py` | mới — structure checker 21/21 OK | commit `bdc21d9` |
| `reports/` | báo cáo (7 file + 00-SUMMARY + file này) | local-only, untracked, không publish |
| test scripts/probe/Lighthouse evidence | `C:\Users\one shot\AppData\Local\Temp\opencode\` | ngoài repo, local-only |

## Trạng thái: DỪNG — chờ phê duyệt merge

- ✅ Redirect 22/22 PASS · ✅ Reproducibility real=0 · ✅ Regression 9/9 · ⚠️ Perf gate median 71 (nguyên nhân: contention máy đo — đã phân tích, không sửa code theo protocol) · ✅ Git commit + push.
- ❌ Chưa merge `seo-upgrade` → `main` (chờ user).
- ❌ Không deploy Cloudflare Pages production, không đổi DNS/domain (theo ràng buộc).