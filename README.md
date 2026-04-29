# GOSRESALE AI — free prod version

Полноценный бесплатный сайт под GitHub Pages + Firebase Spark Plan.

## Что есть внутри

- Современный AI/SaaS дизайн
- Анимации, hover-эффекты, таймер, адаптив
- Регистрация и вход через Firebase Auth
- Товары через Firestore
- Админ-панель `admin.html`
- Заказы / заявки на покупку
- Техподдержка
- Отзывы от авторизованных пользователей
- Бесплатный запуск на GitHub Pages

## Файлы

- `index.html` — основной сайт
- `style.css` — весь дизайн
- `app.js` — логика сайта
- `admin.html` — админ-панель
- `admin.js` — логика админки
- `firebase-config.js` — сюда вставить Firebase ключи
- `firestore.rules` — правила безопасности для Firestore

## Как запустить бесплатно

### 1. Создай Firebase проект

Перейди на Firebase Console и создай проект.

### 2. Включи Authentication

Authentication → Sign-in method → Email/Password → Enable.

### 3. Включи Firestore

Firestore Database → Create database → Start in production mode.

Потом зайди в Rules и вставь содержимое файла `firestore.rules`.

Важно: если поменяешь admin email, поменяй его и в `firebase-config.js`, и в `firestore.rules`.

### 4. Создай админа

Authentication → Users → Add user:

Email: `admin@gosresale.ai`
Password: `admin123`

Пароль можно поставить любой, но потом входи именно с ним.

### 5. Вставь Firebase config

Project Settings → Your apps → Web app → скопируй config.

Открой `firebase-config.js` и замени строки `PASTE_...` на свои значения.

### 6. Запусти на GitHub Pages

1. Создай репозиторий на GitHub.
2. Загрузи все файлы из папки.
3. Settings → Pages.
4. Source: Deploy from branch.
5. Branch: `main`, folder: `/root`.
6. Нажми Save.

Через минуту сайт будет доступен по ссылке GitHub Pages.

## Как войти в админку

Открой:

`твоя-ссылка/admin.html`

Войди под email, который указан как `ADMIN_EMAIL` в `firebase-config.js`.

По умолчанию:

Email: `admin@gosresale.ai`
Password: `admin123`

## Важно

Это бесплатная версия на Firebase Spark Plan. Она подходит для старта, теста, витрины и первых продаж через заявки. Прямая оплата картой на сайте бесплатно без платёжного провайдера невозможна, поэтому здесь сделаны заявки на оплату: USDT / карта / связаться вручную.
