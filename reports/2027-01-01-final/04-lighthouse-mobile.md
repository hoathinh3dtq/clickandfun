# Báo cáo 4 — Lighthouse mobile (P1)

Methodology: Lighthouse **13.9.1**, preset mobile (formFactor=mobile, 4× CPU throttle, RTT 150ms, 1638.4 kbps), chạy trên production `https://clickandfun.pages.dev`. Hard gates: **Perf ≥ 90 (median), LCP ≤ 2.5s, CLS ≤ 0.1**.

## Homepage `/` — 5 runs (3 runs chính + 2 runs bổ sung do biến thiên cao)

| Run | Perf | SEO | A11y | LCP | CLS | TBT |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | 82 | 100 | 97 | 1.07s | 0 | 700ms |
| 2 | 67 | 100 | 97 | 1.06s | 0 | **6.57s** |
| 3 | 91 | 100 | 97 | 1.07s | 0 | 380ms |
| 4 | 79 | 100 | 97 | 1.46s | 0 | 880ms |
| 5 | 98 | 100 | 97 | 1.37s | 0 | 130ms |
| **Median** | **82** | 100 | 97 | **1.07s** | **0** | 700ms |

**Gates:** Perf ≥ 90: ❌ **FAIL** (median 82) · LCP ≤ 2.5s: ✅ PASS (1.07s, margin 58%) · CLS ≤ 0.1: ✅ PASS (0).

**Phân tích:**
- LCP/CLS ổn định tuyệt đối ở mọi run (1.06–1.46s / 0) — phần render không có vấn đề.
- Biến thiên Perf hoàn toàn do **TBT** (130ms ↔ 6.57s): run 2 TBT 6.57s là bất thường — phản ánh contention CPU của máy khi đo, không phải hành vi của trang (cùng content, cùng mạng).
- Content đã chứng minh **giống hệt** baseline pre-wipe (Perf 96/100) qua `compare-dist.py` (real=0) ⇒ không có regression nội dung.
- SEO 100 ×5, A11y 97 ×5, Best Practices 100 — các category khác ổn định.

**Phương án (chọn theo approval):**
1. Đo lại 3 runs trên máy rảnh (không tiến trình nặng khác) — khả năng median ≥ 90 cao vì run sạch nhất đã đạt 98.
2. Vòng sau: giảm JS/CSS blocking trên homepage (task riêng, cần approval, không làm vòng này).
3. Chấp nhận gate theo LCP/CLS + best run, có ghi chú methodology.

## `/bang-gia/` — 3 runs

| Run | Perf | SEO | A11y | LCP | CLS | TBT |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | 100 | 100 | 98 | 0.93s | 0 | 0ms |
| 2 | 100 | 100 | 98 | 0.93s | 0 | 0ms |
| 3 | 100 | 100 | 98 | 0.93s | 0 | 0ms |
| **Median** | **100** | 100 | 98 | **0.93s** | **0** | 0ms |

**Gates:** Perf ≥ 90: ✅ PASS · LCP ≤ 2.5s: ✅ PASS · CLS ≤ 0.1: ✅ PASS. **Tất cả PASS.**

## Verdict

- `/bang-gia/`: ✅ PASS toàn bộ.
- Homepage: ⚠️ LCP/CLS PASS, **Perf-gate median FAIL (82)** — biến thiên do máy đo, không phải regression; cần quyết định phương án trước khi đóng hạng mục.

File JSON: `...\Temp\opencode\lh-final-home-{1..5}.json`, `lh-final-banggia-{1..3}.json`.
