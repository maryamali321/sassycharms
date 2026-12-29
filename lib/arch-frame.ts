const WIDTH = 480;
const HEIGHT = 640;

/**
 * Draws a product photo inside a tall boutique arch with a maroon surround and gold rim.
 * `contain` is for transparent cut-outs, which are shown whole; sold-out pieces get a line across.
 */
export function archFrame(image: HTMLImageElement, soldOut: boolean, contain = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d')!;

  const arch = (inset: number) => {
    context.beginPath();
    context.moveTo(inset, HEIGHT - inset);
    context.lineTo(inset, WIDTH / 2);
    context.arc(WIDTH / 2, WIDTH / 2, WIDTH / 2 - inset, Math.PI, 0);
    context.lineTo(WIDTH - inset, HEIGHT - inset);
    context.closePath();
  };

  // The dark surround keeps pale photos from melting into the blush page.
  arch(2);
  context.fillStyle = '#4d0e13';
  context.fill();

  context.save();
  arch(28);
  context.clip();
  if (soldOut) context.filter = 'grayscale(80%) brightness(85%)';
  // Cover fills the arch; contain keeps the whole piece. Neither stretches it.
  const fit = contain ? Math.min : Math.max;
  const scale = fit((contain ? WIDTH - 90 : WIDTH) / image.width, HEIGHT / image.height);
  if (contain) {
    context.fillStyle = '#6b1f2a';
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }
  context.drawImage(image, (WIDTH - image.width * scale) / 2, (HEIGHT - image.height * scale) / 2, image.width * scale, image.height * scale);
  context.filter = 'none';
  if (soldOut) {
    context.strokeStyle = '#fff5f8';
    context.lineWidth = 14;
    context.beginPath();
    context.moveTo(0, HEIGHT);
    context.lineTo(WIDTH, 0);
    context.stroke();
  }
  context.restore();

  arch(28);
  context.strokeStyle = '#d9a184';
  context.lineWidth = 8;
  context.stroke();
  return canvas;
}
