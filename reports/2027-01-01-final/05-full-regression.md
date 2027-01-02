# Báo cáo 5 — Regression đầy đủ (P1)

Mọi test chạy trên local mirror `http://127.0.0.1:8123` (source build — đã chứng minh == production qua compare-dist, real=0). Camera dùng fake device (`--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`); Telegram test dùng route interception của Playwright — **không gửi tin nhắn thật**.

## Batch 6 test chính — 6/6 exit 0

| Test | Exit | Bằng chứng (log) |
|---|:---:|---|
| `test-flows.js` | 0 | 8 dòng PASS: camera start (fake device, label "Chụp ảnh 1/4"), countdown, shot 1..4, `result downloaded` PNG **763.816 B** (upload) & **259.669 B** (camera), `Esc closes booth & restores focus` (hidden=true, locked=false, focus về booth CTA), `result-book closes booth & navigates to booking` (hash `#dat-lich`, y=7975) — `ERRORS: none` |
| `test-4x6.js` | 0 | `PASS [capture] pair chip /2 — Ảnh 1 / 2`, `console errors: none`, **ALL GREEN** |
| `test-export.js` | 0 | export PNG content OK (`<<<CONTENT_END`), `SITE {"hotline":"0982 467 019","fbHidden":false}`, **ERRORS none** |
| `test-file.js` | 0 | booth Ready=true, toast function, PNG blob 720×2450 render OK; warning font CORS chỉ xuất hiện trong ngữ cảnh `file://` (hạn chế trình duyệt, **by design** — qua http font load 12/12 như log INFO cho thấy) |
| `test-mobile-sections.js` | 0 | `MOBILE AUDIT ALL GREEN ✅`, console/page errors: none |
| `test-responsive.js` | 0 | overflow check width 1024/1280/1920: `bad: []`, `errors: []`; m390 panel/responsive info đầy đủ, errors [] |

## Booking & Telegram

- Booking: `result-book` navigation tới `#dat-lich` PASS (flows log); form 9 fields + hidden radios (`checked=true` + dispatch `change`) đã được các round trước xác nhận — vòng này không đổi code form nên không re-test form đầy đủ (chỉ flows-level).
- `test-telegram.js`: **TELEGRAM AUTO-SEND OK** — 1 send bị intercept, payload đúng.
- `test-tg-retry.js`: **RETRY LOGIC OK** — retry 2 attempts / allfail tối đa 3, **0 pageerrors**.
- Cả 2 exit 0.

## Viewport thật 360 / 390 / 414 px (`viewport-check.js`, 5 routes × 3 widths = 15 case)

```
360px, 390px, 414px trên /, /bang-gia/, /dich-vu/, /khu-vuc/ninh-binh/, /blog/
→ overflow document: 0px (mọi case) | unclipped wide elements: 0 | pageErrors: 0
VIEWPORT 360/390/414 ALL OK
```

- Các phần tử "rộng hơn viewport" duy nhất là `topbar__track` (2097px) và `marquee__track` (3078px) — **cố ý rộng, bị `overflow:hidden` của cha cắt** (ticker/marquee decoration), không gây layout breakage.
- `test-responsive.js` (round trước) đã phủ 360/390 + desktop; vòng này bổ sung **414px** qua viewport-check.

## Verdict: ✅ PASS — photobooth (camera/export/booking) và Telegram toàn vẹn, không broken link/section, mobile 3 widths sạch.
