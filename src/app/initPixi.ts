import * as PIXI from "pixi.js-legacy";

export function initPixi(host: HTMLElement) {
  const app = new PIXI.Application({
    width: 520,
    height: 360,
    antialias: true,
    backgroundColor: 0xffffff,
    forceCanvas: true,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });

  host.innerHTML = "";
  host.appendChild(app.view as HTMLCanvasElement);

  return app;
}
