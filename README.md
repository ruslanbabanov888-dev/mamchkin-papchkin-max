# Мамчкин & Папчкин — MAX edition

Независимая адаптация семейной игры «Мамчкин & Папчкин» для MAX Mini Apps.

> Этот репозиторий отделён от Telegram-версии. Изменения здесь не должны менять исходный Telegram-репозиторий, Telegram-бота или его рабочую инфраструктуру.

## Статус

- Исходный игровой проект скопирован полностью вместе с историей Git.
- Игровое ядро, карточки, оформление и локальное хранение пока сохранены из исходной версии.
- MAX Bridge SDK и MAX-first platform adapter подключены на клиенте; серверная проверка запуска MAX и MAX-платежи ещё не подключены.
- MAX Mini App URL в настройках MAX-бота должен оставаться пустым до готовности совместимой сборки.
- Публикация Telegram Web App и развёртывание Telegram Edge Function в этом репозитории отключены по умолчанию.

## Платформенное разделение

| Часть | Текущее состояние |
|---|---|
| Игровое ядро и карточки | Сохранены из исходного проекта |
| Локальные заметки и медиа | Сохранены; облачная синхронизация не включается автоматически |
| MAX Bridge / запуск MAX | Требует отдельной реализации |
| Проверка MAX launch data | Реализована в коде `max-auth`, ожидает секреты и развёртывание |
| MAX платежи и Premium | Не подключены; Telegram Stars не переносятся |
| Telegram bot / Telegram export | Оставлены как legacy-код, не являются MAX-интеграцией |
| Telegram Supabase function | Оставлена для справки, не развёртывать из этого репозитория |
| Android | Отдельный нативный путь; не смешивать с MAX Bridge |

## Безопасность и приватность

- Не хранить личные фото, видео, аудио, голосовые записи и заметки в Supabase Storage или базе данных.
- Не создавать облачный семейный архив без отдельного согласованного решения.
- Любая передача пользовательского файла должна быть явной, разовой и подтверждённой пользователем.
- Не использовать Telegram `initData`, Telegram Bot API или Telegram Stars как способ авторизации/оплаты в MAX.
- Не публиковать MAX Mini App до серверной проверки подлинности launch data.
- Не развёртывать Telegram Edge Function из этого репозитория.

## GitHub Actions: защита legacy-путей

Два workflow сохранены как справочные/legacy:
- `.github/workflows/deploy-telegram-bot.yml`
- `.github/workflows/deploy-telegram-webapp.yml`

Они требуют явного repository variable:
- `ENABLE_LEGACY_TELEGRAM_BOT_DEPLOY=true`
- `ENABLE_LEGACY_TELEGRAM_PAGES_DEPLOY=true`

Не задавайте эти переменные в MAX-репозитории. Для будущей MAX-публикации будет создан отдельный workflow.

## Supabase

`supabase/config.toml` указывает только на отдельный MAX-проект `xutlsvcwhonwmuchrmir` (регион Paris), не на Telegram-проект. Функция `max-auth` пока не развёрнута: сначала нужно добавить `MAX_BOT_TOKEN`, `MAX_SESSION_SECRET` и `MAX_APP_ORIGIN` в секреты MAX-проекта. Не развёртывайте Telegram-функцию из этого репозитория.

Сейчас исходный экран игры может читать опубликованный базовый контент из существующего публичного endpoint. Это чтение не является MAX-авторизацией и не должно использоваться для хранения личных данных.

## Проверки

```bash
npm install
npm run verify
npm run build:printer
npm run prepare:web
```

Проверки исходных Telegram-модулей пока сохранены как тесты унаследованного кода; это не означает, что Telegram-интеграция поддерживается в MAX.

## Следующие этапы

1. Развернуть `max-auth` в отдельном MAX backend после настройки секретов и проверить реальный запуск MAX.
2. Перевести платформенные действия приложения на единый adapter и убрать Telegram-зависимые сценарии из MAX-сборки.
3. Подключить MAX-специфичные действия и проверить основную игру внутри MAX на Android и iOS.
4. Только затем проектировать Premium, платежи и передачу/экспорт файлов.


## Android app identity

The MAX Android build has its own install identity and launcher branding so it can be installed alongside the Telegram app:

- Display name: `Мамчкин & Папчкин MAX`
- Release application ID: `ru.mamchkinpapchkin.max`
- Debug application ID: `ru.mamchkinpapchkin.max.test` (the `.test` suffix is applied by the debug build workflow)
- Launcher icon: a MAX-specific crowned lion cub in a royal-blue and gold palette.

The Telegram Android application ID and its repository are not changed by this MAX-only configuration.
