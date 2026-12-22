# Версии мобильных приложений

## Правила

- `GET /releases` возвращает все релизы, включая архив. `GET /releases/check` проверяет обновление для одного приложения и платформы.
- Для каждого приложения и платформы допускается только один активный выпуск. Создание активного выпуска или восстановление из архива автоматически архивирует остальные выпуски этой пары, независимо от даты релиза. Создание архивного выпуска не меняет активный.
- Переключение выполняется в транзакции: при ошибке сохранения предыдущий выпуск остаётся активным. Ограничение закреплено уникальным индексом SQLite.
- Сочетание `appId`, `platform`, `actualVersionCode` уникально, включая архив. Повторное создание или изменение другого выпуска на это сочетание возвращает 409 «Релиз уже существует». Изменение самого выпуска допустимо.
- Архивация или перенос последней активной версии запрещены (400). Для отката восстановите нужный выпуск из архива — текущий выпуск автоматически станет архивным.
- В `/releases/check` обновление обязательно, если `current_version < minVersionCode` или у релиза явно задан `isMandatory: true`. При равной или большей версии порог не включает обязательность. Сам `minVersionCode` не меняет сохранённый флаг `isMandatory`. Чтобы убрать порог, передайте `minVersionCode: null`.
- `current_version` — целочисленный код установленной версии. В `version` возвращается актуальный неархивный выпуск. Если его код отличается от установленного, `needs_update: true`, включая откат на меньший код. При совпадении кодов `needs_update: false`, объект `version` сохраняется. Только при отсутствии активного выпуска ответ — `{ "needs_update": false, "version": null }`.

## API

| Метод | Адрес                                                                | Действие                                                           |
| ----- | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| POST  | /apps                                                                | Создать приложение: `{"app_id":"ads365","name":"Ads365"}`          |
| GET   | /apps                                                                | Приложения с `id`, `name`, `app_id`                                |
| POST  | /releases                                                            | Создать выпуск                                                     |
| GET   | /releases/check?app_id=ads365&platform=android&current_version=10805 | `{ needs_update, version }`; все три параметра обязательны |
| GET   | /releases                                                            | Все релизы, включая архив, по убыванию releaseDate                 |
| GET   | /releases/:id                                                        | Получить выпуск                                                    |
| PATCH | /releases/:id                                                        | Изменить поля выпуска                                              |

```bash
curl --request POST 'http://127.0.0.1:7015/releases' \
  --header 'Content-Type: application/json' \
  --data '{
    "appId": "ads365",
    "platform": "android",
    "actualVersionName": "2.8.0",
    "actualVersionCode": 20800,
    "minVersionCode": 19003,
    "description": "Исправлены ошибки",
    "releaseDate": "2026-12-18",
    "isArchive": false,
    "isMandatory": false,
    "downloadUrl": null
  }'
```

Обязательные поля: `appId`, `platform`, `actualVersionName`, `actualVersionCode`.
`platform`: `android` или `ios`.
Коды — положительные целые числа, `minVersionCode` не больше `actualVersionCode`.
Дата — YYYY-MM-DD, по умолчанию сегодня UTC.
Поля `isArchive` и `isMandatory` по умолчанию false, `minVersionCode` и `downloadUrl` — null.
Неверные данные — 400, отсутствующая запись — 404, повторный app_id — 409.

При создании приложения пробелы по краям `app_id` и `name` удаляются.
Оба поля должны быть непустыми строками.
Если `app_id` уже существует, ответ — 409 с сообщением «Приложение уже существует»; существующая запись не изменяется.
Одинаковые названия с разными `app_id` допустимы, регистр `app_id` учитывается.
POST и PATCH принимают только JSON с Content-Type: application/json.
Числа, true/false и null передавать без кавычек.
Автоматического преобразования строк и полной валидации полей в MVP нет.

## Хранение и запуск

Таблица `applications`: `id`, `name`, `app_id` (уникальный).
Таблица `releases`: `id`, `app_id` (внешний ключ), `platform`, `actual_version_name`, `actual_version_code`, `min_version_code`, `description`, `release_date`, `is_archive`, `is_mandatory`, `download_url`. Флаги хранятся как 0/1, API возвращает boolean. Сочетание `app_id`, `platform`, `actual_version_code` защищено UNIQUE.
Если приложение ещё не зарегистрировано, создание выпуска добавляет его с name = appId.

```sh
npm install
npm run build
npm run start:dev
```
