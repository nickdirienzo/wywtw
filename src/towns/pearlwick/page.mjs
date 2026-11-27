// PLACEHOLDER page, replaced by the real game.
export function createPolish(app) {
  app.root.innerHTML = '<div class="stagewrap"><canvas class="scene" width="400" height="260"></canvas></div><div class="log">Under construction.</div>';
  const stage = app.root.querySelector('canvas');
  return { id: app.id, palette: null, stage, init: async () => {}, show() { app.shopState(app.id, { open: false }); }, tick() {}, draw() {}, musicKey: () => null,
    awayNote: () => null, affordable: () => 0, say() {}, showAlert() {}, debug: {} };
}
