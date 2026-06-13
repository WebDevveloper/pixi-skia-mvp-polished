declare module "canvaskit-wasm/bin/canvaskit.js" {
  const CanvasKitInit: (options?: {
    locateFile?: (file: string) => string;
  }) => Promise<any>;

  export default CanvasKitInit;
}

declare module "canvaskit-wasm/bin/canvaskit.wasm?url" {
  const url: string;
  export default url;
}
