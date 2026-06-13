import CanvasKitInit from "canvaskit-wasm/bin/canvaskit.js";
import canvasKitWasmUrl from "canvaskit-wasm/bin/canvaskit.wasm?url";

export async function initCanvasKit() {
  return CanvasKitInit({
    locateFile: () => canvasKitWasmUrl,
  });
}
