# Pixi → Skia MVP

Небольшое TypeScript-приложение, которое показывает, как один `PIXI.Container` можно отрисовать двумя способами:

- через Pixi.js legacy canvas renderer;
- через Skia / CanvasKit renderer;
- затем экспортировать ту же сцену в PDF, сохранив фигуры в векторном виде.

Проект сделан как MVP под тестовое задание. Он не пытается заменить весь renderer Pixi.js, а поддерживает ограниченный и явно описанный набор объектов.

## Что реализовано

- TypeScript + Vite.
- `pixi.js-legacy@7.2.4`.
- `PIXI.Application` создаётся с `forceCanvas: true`.
- Два canvas рядом:
  - `Canvas 1` — Pixi.js legacy;
  - `Canvas 2` — Skia / CanvasKit.
- Публичная функция `convertPixiContainerToSkia`, которая принимает настоящий `PIXI.Container`.
- Поддержка вложенных контейнеров и трансформаций:
  - `position` / translate;
  - `angle` / rotation;
  - `scale`;
  - вложенные `PIXI.Container`.
- Поддерживаемый subset объектов:
  - `PIXI.Graphics.drawRect`;
  - `PIXI.Graphics.drawEllipse`;
  - `PIXI.Graphics.moveTo` / `lineTo` для линий;
  - `PIXI.Graphics.drawShape` для polygon shape;
  - `PIXI.Sprite` для PNG-картинки.
- Интерактивность:
  - `pointerdown`;
  - `pointerup`;
  - события работают и на Pixi canvas, и на Skia canvas.
- UI для проверки:
  - добавление случайной фигуры или линии;
  - сброс сцены;
  - экспорт в PDF;
  - event log.
- PDF export:
  - фигуры экспортируются как векторные paths / lines;
  - sprite вставляется как bitmap.

## Почему есть metadata layer

Парсить произвольный `PIXI.Graphics` через внутренние структуры Pixi можно, но для тестового MVP это было бы хрупко: внутренние данные Pixi зависят от версии и не являются удобным стабильным форматом экспорта.

Поэтому в проекте используется более контролируемый подход: объекты создаются через фабрики в `src/scene/factories.ts`.

Фабрика делает две вещи:

1. создаёт настоящий Pixi-объект;
2. сохраняет рядом metadata в `WeakMap`.

Эта metadata затем используется для:

- рендера через CanvasKit;
- экспорта в PDF;
- hit testing на Skia canvas.

При этом приложение всё равно работает с настоящим `PIXI.Container`: renderer обходит его детей, берёт Pixi `worldTransform` и рисует поддерживаемые объекты на втором canvas.

## Ограничение по Skia PDF backend

В MVP реализован CanvasKit render и векторный PDF-export из той же модели команд, что используется для Skia-рендера.

Полная интеграция именно со Skia PDF backend (`SkPDF` / `SkDocument`) в браузере требует кастомной WASM-сборки CanvasKit/Skia с bindings к PDF backend. Это вынесено как следующий технический шаг и описано отдельно в `docs/skia-pdf-backend-notes.md`.

Текущий MVP сознательно оставляет такую границу:

```txt
PIXI.Container
  → metadata / draw commands
  → CanvasKit renderer
  → vector PDF exporter
```

Такой подход позволяет проверить основную архитектуру: обход контейнера, трансформации, события, второй renderer и векторный экспорт без вставки скриншота в PDF.

## Запуск

```bash
npm install
npm run dev
```

Открыть:

```txt
http://localhost:5173
```

## Build

```bash
npm run build
```

## Структура

```txt
src/
  app/
    initCanvasKit.ts
    initPixi.ts

  events/
    hitTest.ts
    pointerBridge.ts

  renderers/
    convertPixiContainerToSkia.ts
    pdfExporter.ts
    skiaRenderer.ts

  scene/
    collectDisplayObjects.ts
    factories.ts
    metadata.ts
    randomShape.ts
    sampleScene.ts

  utils/
    color.ts
    matrix.ts

  main.ts
  styles.css
```

## Что проверить вручную

1. Оба canvas показывают одну и ту же сцену.
2. Клик по фигурам на Pixi canvas добавляет запись в event log.
3. Клик по тем же фигурам на Skia canvas тоже добавляет запись в event log.
4. Кнопка генерации добавляет новую фигуру на оба canvas.
5. Export PDF скачивает файл.
6. В PDF фигуры остаются векторными, а PNG sprite вставляется как bitmap.
