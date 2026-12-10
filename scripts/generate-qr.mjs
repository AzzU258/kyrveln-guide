import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const url = process.argv[2] || "https://kyrveln.com/";
const outputDirectory = new URL("../assets/", import.meta.url);
const pngPath = fileURLToPath(new URL("guide-qr.png", outputDirectory));
const svgPath = fileURLToPath(new URL("guide-qr.svg", outputDirectory));
const transparentPngPath = fileURLToPath(
  new URL("guide-qr-transparent.png", outputDirectory),
);
const transparentSvgPath = fileURLToPath(
  new URL("guide-qr-transparent.svg", outputDirectory),
);

await mkdir(outputDirectory, { recursive: true });

await Promise.all([
  QRCode.toFile(pngPath, url, {
    color: {
      dark: "#000000FF",
      light: "#FFFFFFFF",
    },
    errorCorrectionLevel: "M",
    margin: 6,
    width: 1600,
  }),
  QRCode.toString(
    url,
    {
      type: "svg",
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
      margin: 6,
    },
  ).then((svg) => writeFile(svgPath, svg)),
  QRCode.toFile(transparentPngPath, url, {
    color: {
      dark: "#000000FF",
      light: "#00000000",
    },
    errorCorrectionLevel: "M",
    margin: 6,
    width: 1600,
  }),
  QRCode.toString(url, {
    type: "svg",
    color: {
      dark: "#000000",
      light: "#00000000",
    },
    errorCorrectionLevel: "M",
    margin: 6,
  }).then((svg) => writeFile(transparentSvgPath, svg)),
]);

console.log(`QR code ready for ${url}`);
