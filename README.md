# LoveLink

MVP сайта знакомств: лента, лайки, совпадения, чат в реальном времени.

## Локальный запуск

```bash
docker compose up -d
npm install
npm run db:push
npm run db:seed
npm run dev
```

Откройте http://localhost:3000

## Production (Docker)

```bash
# Сгенерируйте секрет
# JWT_SECRET=your-random-secret

docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec app npx tsx prisma/seed.ts
```

## Деплой на Render

1. Загрузите репозиторий на GitHub
2. [render.com](https://render.com) → New → Blueprint → подключите репозиторий
3. Укажите `NEXT_PUBLIC_APP_URL` = URL вашего сервиса на Render (например `https://lovelink.onrender.com`)
4. После деплоя выполните seed через Render Shell: `npx tsx prisma/seed.ts`

## Тестовые аккаунты

Пароль для всех: `password123`

- anna@example.com
- dmitry@example.com
- elena@example.com
