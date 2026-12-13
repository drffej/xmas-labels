import {
  createRasterDocument,
  type RasterStrip,
  type RenderedDocument,
} from "react-phomemo-printer/core";

/** Original line artwork designed for a 1-bit thermal head. */
export async function makeSantaArtwork(): Promise<ImageBitmap> {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 144;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 192, 144);
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "black";
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(62, 48);
  ctx.quadraticCurveTo(75, -3, 119, 17);
  ctx.quadraticCurveTo(143, 22, 144, 43);
  ctx.lineTo(126, 34);
  ctx.lineTo(124, 53);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(146, 46, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(96, 72, 39, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(58, 77);
  ctx.quadraticCurveTo(46, 107, 75, 125);
  ctx.quadraticCurveTo(95, 149, 115, 125);
  ctx.quadraticCurveTo(147, 103, 134, 77);
  ctx.quadraticCurveTo(119, 95, 96, 86);
  ctx.quadraticCurveTo(75, 95, 58, 77);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "black";
  for (const x of [81, 111]) {
    ctx.beginPath();
    ctx.arc(x, 69, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.ellipse(96, 83, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(86, 103);
  ctx.quadraticCurveTo(96, 112, 106, 103);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(54, 43, 84, 15, 7);
  ctx.fill();
  ctx.stroke();
  for (const [x, y] of [
    [25, 38],
    [164, 94],
    [22, 108],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x + 7, y);
    ctx.moveTo(x, y - 7);
    ctx.lineTo(x, y + 7);
    ctx.stroke();
  }
  return createImageBitmap(canvas);
}

/** Overlay a chamfered candy-stripe tag border, retaining exact raster ownership. */
export function frameLabel(
  source: RenderedDocument,
  style: "candy" | "scalloped" = "candy",
): RenderedDocument {
  const width = source.width,
    height = source.height;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 255;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(37, 9);
    ctx.lineTo(width - 37, 9);
    ctx.lineTo(width - 9, 37);
    ctx.lineTo(width - 9, height - 13);
    ctx.lineTo(9, height - 13);
    ctx.lineTo(9, 37);
    ctx.closePath();
  };
  let start = 0;
  const strips: RasterStrip[] = [];
  for (const strip of source.strips) {
    const image = ctx.createImageData(width, strip.height);
    for (let y = 0; y < strip.height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4,
          value =
            (strip.data[y * strip.widthBytes + (x >> 3)] >> (7 - (x % 8))) & 1
              ? 0
              : 255;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
        image.data[i + 3] = 255;
      }
    ctx.putImageData(image, 0, 0);
    ctx.save();
    ctx.translate(0, -start);
    path();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 10;
    ctx.stroke();
    // Alternating diagonal white strokes clipped to the outer border's ring.
    ctx.save();
    path();
    ctx.rect(18, 42, width - 36, height - 64);
    ctx.clip("evenodd");
    ctx.strokeStyle = "white";
    ctx.lineWidth = 5;
    for (let y = -width; y < height + width; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y + width);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 19);
    ctx.lineTo(width - 40, 19);
    ctx.lineTo(width - 20, 40);
    ctx.lineTo(width - 20, height - 24);
    ctx.lineTo(20, height - 24);
    ctx.lineTo(20, 40);
    ctx.closePath();
    ctx.stroke();
    if (style === "scalloped") {
      ctx.fillStyle = "white";
      ctx.strokeStyle = "black";
      ctx.lineWidth = 1;
      for (let y = 46; y < height - 30; y += 9) {
        for (const x of [22, width - 22]) {
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      for (let x = 44; x < width - 40; x += 9) {
        for (const y of [21, height - 25]) {
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, width, strip.height).data,
      data = new Uint8Array(strip.data.length);
    for (let y = 0; y < strip.height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (pixels[i] < 128)
          data[y * strip.widthBytes + (x >> 3)] |= 1 << (7 - (x % 8));
      }
    strips.push({ ...strip, data });
    start += strip.height;
  }
  return createRasterDocument({
    width,
    strips,
    warnings: source.warnings,
    layout: { tables: { ...source.layout.tables } },
  });
}

/** Santa carrying a snowy sack beside a gift-filled sleigh, drawn for monochrome output. */
export async function makeSleighArtwork(): Promise<ImageBitmap> {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const ctx = c.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 320, 210);
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "black";
  // Snowy pines, kept open so the foreground remains legible on thermal paper.
  for (const [x, y, size] of [
    [17, 77, 41],
    [57, 54, 55],
    [116, 78, 39],
    [170, 65, 52],
    [289, 61, 45],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * 0.4, y + size * 0.55);
    ctx.lineTo(x - size * 0.2, y + size * 0.55);
    ctx.lineTo(x - size * 0.58, y + size);
    ctx.lineTo(x + size * 0.58, y + size);
    ctx.lineTo(x + size * 0.2, y + size * 0.55);
    ctx.lineTo(x + size * 0.4, y + size * 0.55);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x, y + size + 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(2, 190);
  ctx.quadraticCurveTo(82, 173, 160, 190);
  ctx.quadraticCurveTo(231, 178, 318, 188);
  ctx.stroke();
  // Postal seal and cancellation waves.
  ctx.save();
  ctx.translate(258, 30);
  ctx.rotate(0.18);
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "black";
  ctx.font = "bold 7px Arial";
  ctx.textAlign = "center";
  ctx.fillText("NORTH POLE", 0, -7);
  ctx.font = "bold 15px serif";
  ctx.fillText("★", 0, 10);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(10, 14 + i * 5);
    ctx.bezierCurveTo(30, 3 + i * 5, 34, 30 + i * 5, 58, 19 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
  // Wrapped gifts.
  for (const [x, y, w, h] of [
    [27, 118, 27, 25],
    [59, 106, 29, 36],
    [92, 122, 28, 23],
  ]) {
    ctx.fillStyle = "white";
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + 7);
    ctx.lineTo(x + w, y + 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 5, y - 3, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + w / 2 + 5, y - 3, 6, 3, 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Sleigh body and curled runners.
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(10, 138);
  ctx.quadraticCurveTo(32, 130, 45, 148);
  ctx.quadraticCurveTo(77, 164, 130, 143);
  ctx.lineTo(120, 174);
  ctx.lineTo(42, 174);
  ctx.quadraticCurveTo(20, 163, 10, 138);
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.beginPath();
  ctx.moveTo(22, 145);
  ctx.quadraticCurveTo(55, 177, 122, 154);
  ctx.stroke();
  ctx.strokeStyle = "black";
  ctx.beginPath();
  ctx.moveTo(41, 173);
  ctx.lineTo(37, 186);
  ctx.moveTo(111, 173);
  ctx.lineTo(107, 186);
  ctx.moveTo(23, 187);
  ctx.lineTo(131, 187);
  ctx.quadraticCurveTo(148, 187, 146, 175);
  ctx.quadraticCurveTo(142, 169, 137, 176);
  ctx.stroke();
  // Santa coat, belt, stepping boots and sleeves.
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.ellipse(239, 132, 30, 38, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(227, 158);
  ctx.lineTo(216, 182);
  ctx.lineTo(206, 185);
  ctx.moveTo(252, 157);
  ctx.lineTo(269, 175);
  ctx.lineTo(282, 172);
  ctx.stroke();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(212, 143);
  ctx.quadraticCurveTo(242, 151, 266, 137);
  ctx.stroke();
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;
  ctx.fillStyle = "white";
  ctx.fillRect(239, 141, 9, 8);
  ctx.strokeRect(239, 141, 9, 8);
  // Sack carried over the shoulder, with white snow dots.
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(231, 102);
  ctx.bezierCurveTo(201, 62, 159, 100, 165, 145);
  ctx.bezierCurveTo(172, 167, 190, 153, 201, 131);
  ctx.lineTo(231, 102);
  ctx.fill();
  ctx.fillStyle = "white";
  for (const [x, y] of [
    [184, 104],
    [202, 99],
    [177, 123],
    [193, 122],
    [175, 142],
    [210, 111],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Face, beard, hat and pom-pom.
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.ellipse(248, 82, 18, 20, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(231, 82);
  ctx.quadraticCurveTo(224, 110, 249, 111);
  ctx.quadraticCurveTo(273, 102, 263, 89);
  ctx.quadraticCurveTo(251, 98, 247, 89);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(229, 70);
  ctx.quadraticCurveTo(243, 34, 269, 60);
  ctx.lineTo(277, 68);
  ctx.lineTo(265, 65);
  ctx.lineTo(263, 76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.roundRect(228, 68, 39, 8, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(278, 69, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(253, 81, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(261, 87);
  ctx.lineTo(267, 89);
  ctx.lineTo(261, 92);
  ctx.stroke();
  // Falling snow accents.
  ctx.fillStyle = "black";
  for (const [x, y] of [
    [12, 33],
    [55, 26],
    [111, 43],
    [153, 20],
    [199, 43],
    [304, 16],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return createImageBitmap(c);
}

/** Workshop dispatch label. The dispatch bars are decoration, not an encoded barcode. */
export async function makeWorkshopArtwork(settings: {
  recipient: string;
  sender: string;
  behaviour: string;
  inspector: string;
  message: string;
}): Promise<ImageBitmap> {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const wrap = (text: string, width: number, size: number): string[] => {
    ctx.font = `${size}px Arial`;
    const lines: string[] = [];
    for (const paragraph of text.replace(/\r\n?/g, "\n").split("\n")) {
      let line = "";
      for (const { segment } of new Intl.Segmenter(undefined, {
        granularity: "grapheme",
      }).segment(paragraph)) {
        if (line && ctx.measureText(line + segment).width > width) {
          lines.push(line);
          line = "";
        }
        line += segment;
      }
      lines.push(line);
    }
    return lines;
  };
  const to = wrap(settings.recipient.trim(), 163, 17);
  const from = wrap(
    `From: ${settings.sender.trim() || "Santa Claus"}`,
    163,
    12,
  );
  const inspector = wrap(
    `Inspected by: ${settings.inspector.trim() || "Santa’s workshop"}`,
    350,
    12,
  );
  const message = settings.message.trim()
    ? wrap(settings.message.trim(), 350, 13)
    : [];
  const recipientHeight = Math.max(
    126,
    25 + Math.max(3, to.length) * 22 + 12 + from.length * 16,
  );
  const footerTop = 337 + recipientHeight;
  c.width = 384;
  c.height = footerTop + 35 + (inspector.length + message.length) * 17 + 24;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "black";
  ctx.fillStyle = "black";
  ctx.lineWidth = 1.4;
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    bold = false,
    align: CanvasTextAlign = "left",
  ) => {
    ctx.font = `${bold ? "bold " : ""}${size}px Arial`;
    ctx.textAlign = align;
    ctx.fillStyle = "black";
    ctx.fillText(value, x, y);
  };
  const line = (x: number, y: number, xx: number, yy: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(xx, yy);
    ctx.stroke();
  };
  const star = (x: number, y: number, r = 5) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * 0.43 : r;
      const px = x + Math.cos(a) * rr,
        py = y + Math.sin(a) * rr;
      if (!i) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };
  const gear = (x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillRect(-3, -21, 6, 9);
      ctx.restore();
    }
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  ctx.strokeRect(8, 8, 368, c.height - 16);
  ctx.strokeRect(13, 13, 358, c.height - 26);
  // Hanging workshop lights.
  ctx.beginPath();
  ctx.moveTo(14, 19);
  ctx.quadraticCurveTo(190, 39, 370, 19);
  ctx.stroke();
  for (let x = 25; x < 367; x += 28) {
    const yy = 19 + 10 * Math.sin(((x - 14) / 356) * Math.PI);
    line(x, yy, x, yy + 7);
    ctx.beginPath();
    ctx.ellipse(x, yy + 10, 2.8, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  text("Santa’s Workshop", 192, 68, 28, true, "center");
  text("Official Gift Delivery", 192, 93, 22, true, "center");
  gear(38, 69);
  gear(346, 69);
  // Placards.
  ctx.save();
  ctx.translate(56, 134);
  ctx.rotate(-0.08);
  ctx.strokeRect(-37, -25, 74, 51);
  text("ELVES", 0, -8, 12, true, "center");
  text("AT WORK", 0, 7, 12, true, "center");
  star(0, 19, 4);
  ctx.restore();
  ctx.save();
  ctx.translate(330, 134);
  ctx.rotate(0.08);
  ctx.strokeRect(-34, -25, 68, 51);
  text("MAKING", 0, -10, 10, true, "center");
  text("CHRISTMAS", 0, 4, 10, true, "center");
  text("MAGIC", 0, 18, 11, true, "center");
  ctx.restore();
  // Friendly elf peeking above a pile of gifts.
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.moveTo(165, 140);
  ctx.lineTo(143, 129);
  ctx.quadraticCurveTo(149, 153, 166, 154);
  ctx.moveTo(219, 140);
  ctx.lineTo(240, 129);
  ctx.quadraticCurveTo(233, 154, 219, 155);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(192, 146, 29, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(163, 137);
  ctx.lineTo(165, 120);
  ctx.lineTo(220, 123);
  ctx.lineTo(220, 143);
  ctx.quadraticCurveTo(209, 137, 202, 128);
  ctx.quadraticCurveTo(185, 143, 179, 133);
  ctx.lineTo(166, 143);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(157, 124);
  ctx.quadraticCurveTo(170, 88, 204, 105);
  ctx.quadraticCurveTo(229, 111, 233, 128);
  ctx.lineTo(218, 118);
  ctx.lineTo(213, 129);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(168, 114);
  ctx.quadraticCurveTo(190, 103, 217, 117);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(159, 123, 64, 9, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(235, 130, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "black";
  for (const x of [181, 203]) {
    ctx.beginPath();
    ctx.arc(x, 146, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(192, 154, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(181, 163);
  ctx.quadraticCurveTo(193, 173, 204, 162);
  ctx.stroke();
  for (const [x, y, w, h] of [
    [26, 178, 25, 16],
    [61, 170, 29, 24],
    [103, 174, 24, 20],
    [253, 164, 31, 30],
    [293, 176, 24, 18],
    [329, 169, 29, 25],
  ]) {
    ctx.strokeRect(x, y, w, h);
    line(x + w / 2, y, x + w / 2, y + h);
    line(x, y + 6, x + w, y + 6);
    ctx.beginPath();
    ctx.ellipse(x + w / 2 - 4, y - 3, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + w / 2 + 4, y - 3, 5, 3, 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const x of [171, 213]) {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.ellipse(x, 185, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = -5; i <= 5; i += 5) line(x + i, 184, x + i, 190);
  }
  for (const [x, y] of [
    [111, 114],
    [252, 112],
    [140, 165],
    [279, 146],
  ])
    star(x, y, 5);
  // Delivery information panels.
  ctx.strokeRect(15, 195, 354, 48);
  line(111, 195, 111, 243);
  line(242, 195, 242, 243);
  text("DELIVERY DATE", 63, 211, 10, true, "center");
  text("DEC 25", 63, 233, 20, true, "center");
  text("WORKSHOP ORIGIN", 177, 211, 10, true, "center");
  text("NORTH POLE", 177, 232, 15, true, "center");
  text("★ PRIORITY ★", 305, 216, 16, true, "center");
  text("CHRISTMAS DELIVERY", 305, 232, 9, true, "center");
  // Circular seal and decorative dispatch bars.
  ctx.beginPath();
  ctx.arc(56, 287, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(56, 287, 32, 0, Math.PI * 2);
  ctx.stroke();
  text("SANTA’S", 56, 266, 9, true, "center");
  text("WORKSHOP", 56, 313, 8, true, "center");
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(56, 271);
  ctx.lineTo(42, 288);
  ctx.lineTo(49, 288);
  ctx.lineTo(39, 300);
  ctx.lineTo(73, 300);
  ctx.lineTo(63, 288);
  ctx.lineTo(70, 288);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(53, 300, 6, 6);
  let x = 109,
    seed = 2512;
  while (x < 363) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const w = 1 + (seed % 3);
    ctx.fillRect(x, 254, Math.min(w, 363 - x), 62);
    x += w + 1 + ((seed >>> 8) % 2);
  }
  text("NORTH POLE · EXPRESS DISPATCH", 237, 328, 9, false, "center");
  // Recipient and approval grid. Height grows for long recipient details.
  line(15, 337, 369, 337);
  line(205, 337, 205, footerTop);
  text("Deliver To:", 24, 355, 14, true);
  let yy = 378;
  for (const value of to) {
    text(value, 24, yy, 17, true);
    yy += 22;
  }
  for (let row = 0; row < Math.max(3, to.length); row++) {
    const y = 383 + row * 22;
    if (y < footerTop - 20) line(24, y, 193, y);
  }
  yy = 378 + Math.max(3, to.length) * 22 + 4;
  for (const value of from) {
    text(value, 24, yy, 12);
    yy += 16;
  }
  for (const [i, [value, label]] of [
    ["naughty", "NAUGHTY"],
    ["nice", "NICE"],
    ["super-nice", "SUPER NICE"],
    ["elf-approved", "ELF APPROVED"],
  ].entries()) {
    const y = 347 + i * 25;
    ctx.strokeRect(218, y, 15, 15);
    if (settings.behaviour === value) {
      ctx.lineWidth = 2.4;
      line(220, y + 7, 224, y + 12);
      line(224, y + 12, 232, y + 2);
      ctx.lineWidth = 1.4;
    }
    text(label, 242, y + 13, 12, true);
  }
  star(350, 450, 7);
  star(333, 463, 5);
  line(15, footerTop, 369, footerTop);
  text(
    "Packed with:  [X] LOVE   [X] MAGIC   [X] GOOD CHEER",
    22,
    footerTop + 18,
    10,
  );
  yy = footerTop + 38;
  for (const value of inspector) {
    text(value, 22, yy, 12);
    yy += 17;
  }
  for (const value of message) {
    text(value, 22, yy, 13);
    yy += 17;
  }
  return createImageBitmap(c);
}
