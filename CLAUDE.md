# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

**AI Craper Plus V3** — Thu thập và hiển thị bài viết JavaScript & React từ dev.to và freeCodeCamp.

- **Monorepo** dùng npm workspaces (`client/` + `server/`)
- `"type": "module"` (ES modules) cho toàn bộ dự án
- Backend cron job chạy lúc **9:00 AM mỗi ngày** để crawl bài viết mới
- Frontend hiển thị bài viết mới nhất, có chức năng lọc theo ngày bằng calendar

---

## Yêu cầu dự án

### Crawling (Backend)
- Mỗi ngày lúc 9h sáng, server tự động chạy crawler qua **node-cron**
- Crawl từ 2 trang: **dev.to** (REST API) và **freeCodeCamp.org** (HTML scraping với cheerio)
- Thu thập: tiêu đề, tác giả, ngày viết, tóm tắt (nếu có), link bài gốc
- Lưu dữ liệu vào **MongoDB**
- Dedup bằng compound unique index `{ source, sourceId }` + `bulkWrite` upsert

### Frontend
- Hiển thị các bài viết của ngày mới nhất
- Mỗi bài hiển thị: tiêu đề, tác giả, ngày viết, tóm tắt, badge nguồn, nút "Read More →" link bài gốc
- Chức năng lọc: nút Filter → hiện calendar → chọn ngày → hiển thị bài viết của ngày đó
- Calendar chỉ cho chọn những ngày có dữ liệu (dùng `filterDate` + `availableDates`)

---

## Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| Frontend | React 19 + Vite 8 |
| Backend | Node.js + Hono + `@hono/node-server` |
| Database | MongoDB + Mongoose |
| Scheduler | node-cron (`0 9 * * *`) |
| Scraping | axios + axios-retry + cheerio |
| Calendar | react-datepicker + date-fns |
| Monorepo | npm workspaces + concurrently |

---

## Cấu trúc thư mục

```
AI-Craper-Plus-V3/
├── client/                         # React + Vite frontend
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── assets/                 # Static images
│   │   ├── components/
│   │   │   ├── Header/             # Header.jsx + Header.css
│   │   │   ├── ArticleCard/        # ArticleCard.jsx + ArticleCard.css
│   │   │   ├── ArticleList/        # ArticleList.jsx + ArticleList.css
│   │   │   ├── DateFilter/         # DateFilter.jsx + DateFilter.css
│   │   │   ├── LoadingSpinner/     # LoadingSpinner.jsx + LoadingSpinner.css
│   │   │   └── ErrorMessage/       # ErrorMessage.jsx + ErrorMessage.css
│   │   ├── hooks/
│   │   │   └── useArticles.js      # Custom hook: data fetching + state
│   │   ├── services/
│   │   │   └── api.js              # API client wrapper
│   │   ├── App.jsx                 # Root component
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx                # Entry point
│   ├── index.html
│   ├── vite.config.js              # Vite config + proxy /api → localhost:3001
│   └── package.json
│
├── server/                         # Hono backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js         # Mongoose connection
│   │   │   └── index.js            # Centralized config loader (env vars)
│   │   ├── crawlers/
│   │   │   ├── base.js             # Base: fetchHTML, fetchJSON, delay
│   │   │   ├── devto.js            # Dev.to REST API crawler
│   │   │   └── freecodecamp.js     # freeCodeCamp HTML scraping crawler
│   │   ├── models/
│   │   │   └── Article.js          # Mongoose schema + model
│   │   ├── routes/
│   │   │   └── articles.js         # Hono routes: /api/articles/*
│   │   ├── services/
│   │   │   └── crawlerService.js   # Orchestrates all crawlers + dedup
│   │   ├── jobs/
│   │   │   └── scheduler.js        # node-cron job: 0 9 * * *
│   │   └── index.js                # Hono app entry point
│   ├── .env.example
│   └── package.json
│
├── package.json                    # Root: npm workspaces + concurrently scripts
├── .gitignore
└── README.md
```

---

## Root Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Chạy đồng thời client (5173) + server (3001) |
| `npm run dev:client` | Chỉ chạy Vite dev server |
| `npm run dev:server` | Chỉ chạy Hono server |
| `npm run build` | Build production client |
| `npm run lint` | Lint cả client và server |

---

## API Endpoints (Hono server, port 3001)

| Method | Path | Mô tả | Query Params |
|--------|------|-------|-------------|
| `GET` | `/api/articles` | Lấy articles, filter theo date/source | `date` (YYYY-MM-DD), `source` (devto/freecodecamp), `page`, `limit` |
| `GET` | `/api/articles/latest-date` | Ngày mới nhất có bài viết | - |
| `GET` | `/api/articles/available-dates` | Tất cả ngày có bài viết (để highlight calendar) | - |
| `GET` | `/api/health` | Health check | - |

### Cơ chế filter date

MongoDB lưu date dạng ISODate. Khi query theo ngày, tạo range từ start-of-day đến start-of-next-day:

```js
const start = new Date(date);
const end = new Date(date);
end.setDate(end.getDate() + 1);
query.date = { $gte: start, $lt: end };
```

---

## MongoDB Schema — Article

```js
{
  title:     { type: String, required: true },
  author:    { type: String, required: true },
  date:      { type: Date,   required: true },
  summary:   { type: String, default: '' },
  url:       { type: String, required: true },
  source:    { type: String, required: true, enum: ['devto', 'freecodecamp'] },
  sourceId:  { type: String, required: true },  // unique ID per source
  createdAt: { type: Date, default: Date.now },
}
// Indexes:
// - Compound unique: { source: 1, sourceId: 1 } → dedup
// - { date: -1 } → query theo ngày
// - { source: 1 } → filter theo nguồn
```

---

## Data Flow

```
Cron (9h daily) → Crawler Service
  ├── devto.js → https://dev.to/api/articles?tag=javascript&tag=react
  └── freecodecamp.js → cheerio scrape /news/tag/javascript/ + /news/tag/react/
       ↓
  bulkWrite upsert (filter: source+sourceId) → MongoDB
       ↓
  Hono API :3001
       ↓  (Vite proxy /api → :3001 in dev)
  React useArticles hook
       ↓
  App → DateFilter + ArticleList → ArticleCard[]
```

---

## Component Data Flow

```
App
 ├── Header              ("AI Craper Plus V3")
 ├── DateFilter           (selectedDate, availableDates, onDateChange)
 │     └── react-datepicker inline — filterDate chỉ cho chọn ngày có bài
 └── ArticleList          (articles, loading, error)
       ├── LoadingSpinner
       ├── ErrorMessage
       └── ArticleCard[]  (title, author, date, summary, source badge, "Read More →")
```

---

## Các packages cần cài đặt

### Root
- `concurrently` — chạy client + server song song

### Client (thêm vào)
- `react-datepicker` — calendar component
- `date-fns` — peer dep cho react-datepicker

### Server (mới)
- `hono` + `@hono/node-server` — web framework
- `mongoose` — MongoDB ODM
- `axios` + `axios-retry` — HTTP client có retry
- `cheerio` — HTML parsing
- `node-cron` — cron scheduler
- `dotenv` — environment variables

---

## Kế hoạch triển khai (6 phases)

### Phase 1 — Restructure monorepo
1. Tạo `server/package.json`
2. Di chuyển toàn bộ file hiện tại vào `client/` (src/, public/, index.html, vite.config.js, .oxlintrc.json)
3. Cập nhật root `package.json` với `"workspaces": ["client", "server"]` + concurrently scripts
4. Cập nhật `.gitignore`
5. Chạy `npm install` từ root

### Phase 2 — Backend foundation
1. `server/src/index.js` — Hono app: cors, logger, health check, mount routes, start server
2. `server/src/config/database.js` — Mongoose connect với MONGODB_URI từ env
3. `server/src/config/index.js` — Config loader từ process.env
4. `server/.env.example` — MONGODB_URI, PORT, CRAWLER config
5. `server/src/models/Article.js` — Schema với 3 indexes
6. `server/src/routes/articles.js` — 3 GET endpoints: `/`, `/latest-date`, `/available-dates`

### Phase 3 — Crawlers
1. `server/src/crawlers/base.js` — fetchHTML, fetchJSON, delay utilities với axios-retry
2. `server/src/crawlers/devto.js` — Gọi REST API `/api/articles?tag=javascript&tag=react&per_page=50`, map fields
3. `server/src/crawlers/freecodecamp.js` — cheerio scrape tag pages `/news/tag/javascript/` và `/news/tag/react/`
4. `server/src/services/crawlerService.js` — Orchestrator: gọi từng crawler, bulkWrite upsert với ordered: false

### Phase 4 — Scheduler
1. `server/src/jobs/scheduler.js` — node-cron schedule `0 9 * * *`, gọi runAllCrawlers()
2. Wire scheduler vào `server/src/index.js` (gọi scheduleCronJobs() sau khi DB connected)

### Phase 5 — Frontend
1. Cài `react-datepicker` + `date-fns` vào client
2. `client/vite.config.js` — thêm proxy `/api` → `http://localhost:3001`
3. `client/src/services/api.js` — fetchArticles, fetchLatestDate, fetchAvailableDates
4. `client/src/hooks/useArticles.js` — custom hook: articles[], selectedDate, availableDates[], loading, error, changeDate()
5. Build components theo thứ tự: Header → ArticleCard → ArticleList → DateFilter → LoadingSpinner → ErrorMessage
6. Viết lại `App.jsx` — orchestrate tất cả components

### Phase 6 — Integration & Polish
1. Chạy `npm run dev` từ root — verify cả 2 services chạy song song
2. Test crawl thủ công → kiểm tra data trong MongoDB → API trả đúng → UI hiển thị
3. Test calendar filter: chọn ngày → API gọi với date param → UI cập nhật
4. CSS styling hoàn chỉnh, responsive layout

---

## Verification Checklist

- [ ] `curl http://localhost:3001/api/health` → `{"status":"ok"}`
- [ ] MongoDB connection thành công khi start server
- [ ] Chạy crawler service thủ công → articles xuất hiện trong MongoDB collection
- [ ] `GET /api/articles?date=YYYY-MM-DD` → trả về đúng articles của ngày đó
- [ ] `GET /api/articles/latest-date` → trả về ngày mới nhất có dữ liệu
- [ ] `GET /api/articles/available-dates` → trả về mảng các ngày có dữ liệu
- [ ] Frontend load tại `localhost:5173` → hiển thị articles mới nhất
- [ ] Filter button → calendar hiện ra → chọn ngày → articles cập nhật
- [ ] "Read More" link → mở bài gốc trong tab mới
- [ ] Startup log: "Scheduled daily crawl at 09:00"

---

## Risk & Mitigation

| Risk | Mitigation |
|------|-----------|
| freeCodeCamp HTML structure thay đổi | Dùng multiple selector fallbacks; log khi selector trả 0 result |
| Dev.to API rate limiting | axios-retry xử lý 429; delay 1s giữa các page |
| Một crawler lỗi không ảnh hưởng crawler khác | Mỗi crawler bọc trong try/catch riêng trong service |
| Không có article cho ngày được chọn | latest-date endpoint trả về ngày gần nhất có data; UI hiển thị empty state |
| MongoDB không khả dụng | Server startup check connection và exit với message rõ ràng nếu lỗi |
| Timezone issues | Date lưu UTC trong MongoDB; client convert với toLocaleDateString(); query dùng full-day range |
