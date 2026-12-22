# Примеры запросов API

## Создать приложение

```bash
curl --request POST 'http://127.0.0.1:7015/apps' \
  --header 'Content-Type: application/json' \
  --data '{
    "app_id": "ads365",
    "name": "Ads365"
  }'
```

## Удалить приложение

```bash
curl --request DELETE 'http://127.0.0.1:7015/apps/ID'
```

## Получить приложения

```bash
curl --request GET 'http://127.0.0.1:7015/apps'
```

## Создать версию Android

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

## Создать версию с минимальными полями

```bash
curl --request POST 'http://127.0.0.1:7015/releases' \
  --header 'Content-Type: application/json' \
  --data '{
    "appId": "ads365",
    "platform": "android",
    "actualVersionName": "2.8.1",
    "actualVersionCode": 20801
  }'
```

## Проверить обновление

```bash
curl --request GET 'http://127.0.0.1:7015/releases/check?app_id=ads365&platform=android&current_version=20800'
```

Ответ содержит `needs_update` и `version`. Если код отличается от актуального,
`needs_update` равен `true`. При совпадении кодов — `false`.
В обоих случаях `version` содержит объект актуального релиза.
Только если активного релиза нет:

```json
{
  "needs_update": false,
  "version": null
}
```

## Получить все версии

```bash
curl --request GET 'http://127.0.0.1:7015/releases'
```

## Получить версию по ID

```bash
curl --request GET 'http://127.0.0.1:7015/releases/ID'
```

## Изменить поля

```bash
curl --request PATCH 'http://127.0.0.1:7015/releases/ID' \
  --header 'Content-Type: application/json' \
  --data '{
    "appId": "ads365",
    "platform": "android",
    "actualVersionName": "2.9.0",
    "actualVersionCode": 20900,
    "minVersionCode": 19003,
    "description": "Обновлён интерфейс",
    "releaseDate": "2026-12-22",
    "status": "active",
    "isMandatory": true,
    "downloadUrl": "https://example.com/ads365.apk"
  }'
```
