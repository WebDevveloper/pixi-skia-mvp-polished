import * as PIXI from "pixi.js-legacy";
import "./styles.css";
import { initCanvasKit } from "./app/initCanvasKit";
import { initPixi } from "./app/initPixi";
import { attachSkiaPointerBridge } from "./events/pointerBridge";
import { convertPixiContainerToSkia } from "./renderers/convertPixiContainerToSkia";
import { exportContainerToVectorPdf } from "./renderers/pdfExporter";
import { SkiaRenderer } from "./renderers/skiaRenderer";
import { createRandomShape } from "./scene/randomShape";
import { createSampleScene } from "./scene/sampleScene";

const pixiHost = document.querySelector<HTMLElement>("#pixi-host")!;
const skiaCanvas = document.querySelector<HTMLCanvasElement>("#skia-canvas")!;
const addRandomButton = document.querySelector<HTMLButtonElement>(
  "#add-random-shape",
)!;
const resetButton = document.querySelector<HTMLButtonElement>("#reset-scene")!;
const exportButton = document.querySelector<HTMLButtonElement>("#export-pdf")!;
const statusElement = document.querySelector<HTMLElement>("#status")!;
const eventLog = document.querySelector<HTMLUListElement>("#event-log")!;

if (
  !pixiHost ||
  !skiaCanvas ||
  !addRandomButton ||
  !resetButton ||
  !exportButton ||
  !statusElement ||
  !eventLog
) {
  throw new Error("Не найдена часть DOM-разметки приложения.");
}

const pixiApp = initPixi(pixiHost);

let mainContainer: PIXI.Container | null = null;
let skiaRenderer: SkiaRenderer | null = null;
let renderQueued = false;

function setStatus(message: string) {
  statusElement.textContent = message;
}

function logEvent(message: string) {
  const item = document.createElement("li");
  const time = new Date().toLocaleTimeString();

  item.textContent = `${time} — ${message}`;
  eventLog.prepend(item);
}

async function renderBothCanvases() {
  if (!mainContainer || !skiaRenderer) {
    return;
  }

  // Stage нельзя обновлять прямым вызовом updateTransform(): у root stage нет parent.
  // Pixi renderer сам выставляет временный root transform во время render.
  pixiApp.renderer.render(pixiApp.stage);

  await convertPixiContainerToSkia({
    container: mainContainer,
    renderer: skiaRenderer,
  });
}

function queueRender() {
  if (renderQueued) {
    return;
  }

  renderQueued = true;

  requestAnimationFrame(() => {
    renderQueued = false;
    void renderBothCanvases();
  });
}

async function resetScene() {
  setStatus("Создаю Pixi.Container...");
  pixiApp.stage.removeChildren();
  eventLog.innerHTML = "";

  mainContainer = await createSampleScene({
    onLog: logEvent,
  });

  pixiApp.stage.addChild(mainContainer);
  await renderBothCanvases();

  setStatus(
    "Сцена готова: Pixi и Skia показывают один контейнер. Можно кликать, добавлять фигуры и экспортировать PDF.",
  );
}

async function bootstrap() {
  setStatus("Загружаю CanvasKit...");

  const CanvasKit = await initCanvasKit();
  skiaRenderer = new SkiaRenderer(CanvasKit, skiaCanvas);

  attachSkiaPointerBridge({
    canvas: skiaCanvas,
    getContainer: () => mainContainer,
  });

  await resetScene();

  addRandomButton.addEventListener("click", () => {
    if (!mainContainer) {
      return;
    }

    const object = createRandomShape({
      onLog: logEvent,
    });

    mainContainer.addChild(object);
    queueRender();
  });

  resetButton.addEventListener("click", () => {
    void resetScene();
  });

  exportButton.addEventListener("click", async () => {
    if (!mainContainer) {
      return;
    }

    pixiApp.renderer.render(pixiApp.stage);
    await exportContainerToVectorPdf(mainContainer);
  });
}

void bootstrap().catch((error) => {
  console.error(error);
  setStatus(error instanceof Error ? error.message : "Неизвестная ошибка.");
});
