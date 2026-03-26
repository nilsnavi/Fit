# ФитТрекер Про

Готовый полнофункциональный проект для Telegram Mini App трекера тренировок.

## Стек проекта
- Backend: NestJS + Prisma + PostgreSQL + Redis + JWT
- Frontend: React + Vite + Zustand
- Инфраструктура: Docker Compose

## PWA (FitTracker Pro)

Frontend теперь поддерживает полноценный PWA-режим через `vite-plugin-pwa`:
- installable на mobile/desktop (manifest + install prompt),
- offline app shell через service worker,
- безопасное runtime caching для read-only `GET`,
- уведомление о новой версии приложения,
- offline-first workflow для активной тренировки (IndexedDB + очередь синхронизации).

### Как это работает
- Используется `injectManifest` и кастомный service worker (`frontend/src/sw.ts`).
- Статика (JS/CSS/worker) кешируется по `StaleWhileRevalidate`, изображения по `CacheFirst`.
- Read-only API `GET` кешируются через `NetworkFirst` (короткий TTL), только для безопасных путей (`/workouts`, `/exercises`, `/analytics`, и т.д.).
- Ответы `auth/token/login/refresh` явно исключены из runtime кеширования.
- Офлайн-фолбэк документа: `frontend/public/offline.html`.
- В UI добавлены:
  - install banner,
  - online/offline banner,
  - update banner ("New version available").

### Офлайн-тренировка и синхронизация
- Активная тренировка сохраняется локально в IndexedDB.
- При сетевой ошибке добавление/удаление подходов:
  - применяется оптимистично в UI,
  - сохраняется в локальную очередь,
  - помечается статусом sync (`saved locally`, `syncing`, `synced`, `failed`).
- При восстановлении сети очередь автоматически проигрывается.
- Для защиты от дублей используется `dedupeKey` для queued actions.

### Как протестировать installability
1. Откройте frontend в Chrome/Edge (`http://localhost:5173`).
2. Откройте DevTools -> Application -> Manifest и убедитесь, что нет ошибок.
3. Дождитесь появления install banner в приложении.
4. Нажмите `Install` и подтвердите установку.
5. Убедитесь, что после установки install banner больше не показывается.

### Как протестировать offline mode
1. Откройте Workout screen и создайте активную тренировку.
2. В DevTools включите `Network -> Offline`.
3. Добавьте/удалите подход:
   - UI должен обновиться мгновенно (optimistic),
   - статус синхронизации должен перейти в `saved locally`.
4. Обновите страницу:
   - активная тренировка должна восстановиться из локального хранилища.
5. Перейдите на новый URL (который не был открыт ранее):
   - должен отображаться offline fallback page.

### Как протестировать update flow
1. Сделайте production build frontend (`npm run build`) и запустите preview (`npm run preview`).
2. Откройте приложение в браузере.
3. Измените любой UI-текст, пересоберите приложение.
4. Обновите вкладку: должен появиться баннер `New version available`.
5. Нажмите `Update` и убедитесь, что подтянулась новая версия.

### PWA smoke-check (командный сценарий)
Используйте этот сценарий как быстрый регресс перед релизом.

1. **Boot + SW**
   - Запустить `frontend` и открыть `Application -> Service Workers`.
   - Проверить, что service worker зарегистрирован и активен.
   - **Pass:** статус `activated`, без ошибок в консоли.

2. **Install UX**
   - На Android/desktop дождаться install banner, нажать `Install`.
   - На iOS проверить подсказку `Share -> Add to Home Screen`.
   - **Pass:** после установки install banner скрыт.

3. **Offline shell**
   - Открыть приложение, затем включить `Network -> Offline`.
   - Перезагрузить уже посещенную страницу и открыть новый путь.
   - **Pass:** app shell работает офлайн, для нового пути показывается fallback-экран.

4. **Offline workout queue**
   - На экране тренировки в офлайне добавить 2-3 подхода и удалить 1 подход.
   - Проверить статус синка `saved locally` и счетчик pending.
   - **Pass:** UI обновляется мгновенно, pending count корректный.

5. **Reconnect sync**
   - Вернуть сеть (`Online`) и дождаться авто-синхронизации.
   - Проверить переход статусов: `syncing -> synced`.
   - **Pass:** pending count становится `0`, дубликаты подходов не появляются.

6. **Update flow**
   - С новой сборкой открыть уже установленную версию.
   - Дождаться баннера `New version available`, нажать `Update`.
   - **Pass:** после reload отображается новая версия.

Шаблон markdown checklist для PR/MR: [docs/pwa-pr-checklist.md](docs/pwa-pr-checklist.md).

## Что исправлено в этой версии
- Стабилизирован запуск `frontend` (добавлена типизация `import.meta.env` для Vite).
- Обновлен Docker-старт `backend`: используется `prisma db push`, чтобы проект запускался даже без папки миграций.
- Улучшен `docker-compose.yml`: добавлены healthcheck для PostgreSQL/Redis, надежные `depends_on`, параметры через `.env`.
- Добавлен корневой `.env.example` для настройки портов и секретов Compose.
- Обновлены backend-скрипты Prisma (`prisma:validate`, `prisma:push`).

## Конфигурация окружения

### 1) Корневой `.env` для Docker Compose
Создайте файл `.env` в корне проекта:

```bash
cp .env.example .env
```

### 2) Backend `.env`

```bash
cp backend/.env.example backend/.env
```

### 3) Frontend `.env`

```bash
cp frontend/.env.example frontend/.env
```

## Локальный запуск (без Docker для приложений)

### 1) Поднять только инфраструктуру
```bash
docker compose up -d postgres redis
```

### 2) Запустить backend
```bash
cd backend
npm install
npm run призма:проверка
npm run призма:генерация
npm run призма:синхронизация
npm run запуск:разработка
```

### 3) Запустить frontend
```bash
cd frontend
npm install
npm run запуск:разработка
```

После запуска:
- Backend: `http://localhost:53000`
- Frontend: `http://localhost:5173`

## Полный запуск через Docker Compose

```bash
docker compose up --build
```

После запуска:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:53000`
- PostgreSQL: `localhost:55432`
- Redis: `localhost:56379`

## Production и Coolify

- В проекте добавлены production-ready образы для `backend` и `frontend`.
- `frontend` работает через Nginx и проксирует `/api` на `backend`.
- Для Coolify используйте `docker-compose.coolify.yml` (без публикации `postgres`/`redis` наружу).
- Если нужен публичный backend (отдельный API-домен), используйте `docker-compose.coolify.public-backend.yml`.
- Health endpoints:
  - Backend liveness: `/health/live`
  - Backend readiness: `/health/ready`
  - Frontend: `/healthz`
- Подробная инструкция по деплою в Coolify: [docs/coolify-deploy.md](docs/coolify-deploy.md)

### Quick start: dual-domain (`app.*` + `api.*`)

1. В Coolify выберите `docker-compose.coolify.public-backend.yml`.
2. Назначьте домены:
   - `frontend` -> `app.your-domain.tld` (порт контейнера `80`)
   - `backend` -> `api.your-domain.tld` (порт контейнера `53000`)
3. Укажите переменные:
   - `API_URL=https://api.your-domain.tld`
   - `FRONTEND_URL=https://app.your-domain.tld`
   - `CORS_ORIGINS=https://app.your-domain.tld`
4. Проверьте после деплоя:
   - `https://app.your-domain.tld/healthz`
   - `https://api.your-domain.tld/health/live`
   - `https://api.your-domain.tld/health/ready`

## Полезные команды

### Команды Prisma (backend)
```bash
cd backend
npm run призма:проверка
npm run призма:генерация
npm run призма:синхронизация
```

### Остановка и очистка Docker окружения
```bash
docker compose down
```

### Политика ignore-файлов
- Правила синхронизации `.gitignore` и `.dockerignore`: [docs/container-ignore-policy.md](docs/container-ignore-policy.md)

## Основные маршруты backend
- `POST /auth/telegram`
- `GET /exercises`
- `POST /exercises`
- `POST /workouts`
- `GET /workouts`
- `GET /workouts/:id`
- `DELETE /workouts/:id`
- `POST /sets`
- `DELETE /sets/:id`
- `GET /analytics/exercise/:exerciseId`
- `GET /recommendations/exercise/:exerciseId`

## Telegram-авторизация
На backend реализована серверная валидация `initData` через HMAC SHA-256.
Для рабочего сценария укажите реальный `TELEGRAM_BOT_TOKEN` в `backend/.env` или в корневом `.env` для Docker.

## Русские npm-команды

Для удобства добавлены русские алиасы команд.

### Backend
- `npm run запуск`
- `npm run запуск:разработка`
- `npm run сборка`
- `npm run призма:проверка`
- `npm run призма:генерация`
- `npm run призма:синхронизация`
- `npm run призма:миграция`
- `npm run посев`

### Frontend
- `npm run запуск:разработка`
- `npm run сборка`
- `npm run предпросмотр`
