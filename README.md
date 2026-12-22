# Версии мобильных приложений

## Правила

- `GET /releases` возвращает все релизы, включая архив. `GET /releases/check` проверяет обновление для одного приложения и платформы.
- Статусы выпуска: `active` — активная версия, `inactive` — рабочая версия, заменённая другой, `archive` — исключённая из выдачи версия. Новый активный выпуск делает прежний неактивным. Для приложения и платформы допускается только одна активная версия.
- Переключение выполняется в транзакции: при ошибке сохранения предыдущий выпуск остаётся активным. Ограничение закреплено уникальным индексом SQLite.
- Сочетание `appId`, `platform`, `actualVersionCode` уникально, включая архив. Повторное создание или изменение другого выпуска на это сочетание возвращает 409 «Релиз уже существует». Изменение самого выпуска допустимо.
- При архивации активной версии активируется последняя неактивная по `created_at`, при одинаковом времени — последняя добавленная. Архивные версии пропускаются. Если подходящих версий нет, активной версии не будет. Восстановление из архива переводит выпуск в `inactive`; откат — в `active`, прежний активный становится `inactive`.
- `created_at` и `updated_at` у приложений и релизов заполняет SQLite в UTC. Триггер обновляет `updated_at` при изменении записи, включая смену статуса.
- Удаление приложения удаляет все его релизы через `ON DELETE CASCADE`.
- В `/releases/check` обновление обязательно, если `current_version < minVersionCode` или у релиза явно задан `isMandatory: true`. При равной или большей версии порог не включает обязательность. Сам `minVersionCode` не меняет сохранённый флаг `isMandatory`. Чтобы убрать порог, передайте `minVersionCode: null`.
- `current_version` — целочисленный код установленной версии. В `version` возвращается актуальный неархивный выпуск. Если его код отличается от установленного, `needs_update: true`, включая откат на меньший код. При совпадении кодов `needs_update: false`, объект `version` сохраняется. Только при отсутствии активного выпуска ответ — `{ "needs_update": false, "version": null }`.

## API

| Метод | Адрес                                                                | Действие                                                           |
| ----- | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| POST  | /apps                                                                | Создать приложение: `{"app_id":"ads365","name":"Ads365"}`          |
| GET   | /apps                                                                | Приложения с `id`, `name`, `app_id`                                |
| DELETE | /apps/:id | Удалить приложение по UUID вместе со всеми релизами |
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
    "status": "active",
    "isMandatory": false,
    "downloadUrl": null
  }'
```

Обязательные поля: `appId`, `platform`, `actualVersionName`, `actualVersionCode`.
`platform`: `android` или `ios`.
Коды — положительные целые числа, `minVersionCode` не больше `actualVersionCode`.
Дата — YYYY-MM-DD, по умолчанию сегодня UTC.
Статус по умолчанию `active`, `isMandatory` — false, `minVersionCode` и `downloadUrl` — null.
Для смены статуса используйте `PATCH /releases/:id` с `{ "status": "active" }`, `{ "status": "inactive" }` или `{ "status": "archive" }`.
Поле `isArchive` сохранено для совместимости: `true` переводит выпуск в архив, `false` при PATCH — в неактивные. В ответах `isArchive` вычисляется по статусу.
Неверные данные — 400, отсутствующая запись — 404, повторный app_id — 409.

При создании приложения пробелы по краям `app_id` и `name` удаляются.
Оба поля должны быть непустыми строками.
Если `app_id` уже существует, ответ — 409 с сообщением «Приложение уже существует»; существующая запись не изменяется.
Одинаковые названия с разными `app_id` допустимы, регистр `app_id` учитывается.
POST и PATCH принимают только JSON с Content-Type: application/json.
Числа, true/false и null передавать без кавычек.
Автоматического преобразования строк и полной валидации полей в MVP нет.

## Хранение и запуск

Таблица `applications`: `id`, `name`, `app_id` (уникальный), `created_at`, `updated_at`.
Таблица `releases`: `id`, `app_id` (внешний ключ с каскадным удалением), `platform`, `actual_version_name`, `actual_version_code`, `min_version_code`, `description`, `release_date`, `status`, `is_mandatory`, `download_url`, `created_at`, `updated_at`. Сочетание `app_id`, `platform`, `actual_version_code` защищено UNIQUE.
Если приложение ещё не зарегистрировано, создание выпуска добавляет его с name = appId.

```sh
npm install
npm run build
npm run start:dev
```
