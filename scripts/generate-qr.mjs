import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const url = process.argv[2] || "https://kyrveln.com/";
const outputDirectory = new URL("../assets/", import.meta.url);
const pngPath = fileURLToPath(new URL("guide-qr.png", outputDirectory));
const svgPath = fileURLToPath(new URL("guide-qr.svg", outputDirectory));

await mkdir(outputDirectory, { recursive: true });

await Promise.all([
  QRCode.toFile(pngPath, url, {
    color: {
      dark: "#15305aFF",
      light: "#f4f8fcFF",
    },
    errorCorrectionLevel: "H",
    margin: 4,
    width: 1200,
  }),
  QRCode.toString(
    url,
    {
      type: "svg",
      color: {
        dark: "#15305a",
        light: "#f4f8fc",
      },
      errorCorrectionLevel: "H",
      margin: 4,
    },
  ).then((svg) => writeFile(svgPath, svg)),
]);

console.log(`QR code ready for ${url}`);
