import "server-only";
import sharp, { type Metadata } from "sharp";

/**
 * Limpa uma foto enviada pelo utilizador antes de a guardar.
 *
 * - Confirma pelo conteúdo (os primeiros bytes) que é mesmo JPG, PNG ou WebP.
 *   Um programa com o nome "foto.jpg" é recusado.
 * - Recusa imagens com demasiados píxeis (ex: 20 000 × 20 000), que podiam
 *   rebentar a memória do servidor ao abrir ("bomba de descompressão").
 * - Volta a desenhar a imagem do zero em JPG. Isto deita fora tudo o que não é
 *   a imagem em si: localização GPS, modelo do telemóvel, data, e qualquer
 *   código escondido dentro do ficheiro.
 */

export class ImageError extends Error {}

const MAX_INPUT_PIXELS = 40_000_000; // ~ 7700 × 5200, mais do que qualquer telemóvel
const MAX_SIDE = 12_000;
const OUTPUT_SIDE = 1600;

function startsWith(buf: Buffer, bytes: number[], offset = 0) {
  return bytes.every((b, i) => buf[offset + i] === b);
}

export function sniffImageType(buf: Buffer): "jpeg" | "png" | "webp" | null {
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return null;
}

export async function sanitizeImage(file: File, opts: { square?: number } = {}): Promise<Buffer> {
  const input = Buffer.from(await file.arrayBuffer());
  const type = sniffImageType(input);
  if (!type) throw new ImageError("Este ficheiro não é uma foto. Só aceitamos JPG, PNG ou WebP.");

  const image = sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: "error", animated: false });
  let meta: Metadata;
  try {
    meta = await image.metadata();
  } catch (e) {
    if (/pixel limit/i.test(String((e as Error)?.message))) throw new ImageError("A foto tem dimensões demasiado grandes.");
    throw new ImageError("Não foi possível ler esta foto. Pode estar estragada.");
  }
  if (meta.format !== type) throw new ImageError("O conteúdo do ficheiro não corresponde a uma foto.");
  if (!meta.width || !meta.height || meta.width > MAX_SIDE || meta.height > MAX_SIDE || meta.width * meta.height > MAX_INPUT_PIXELS) {
    throw new ImageError("A foto tem dimensões demasiado grandes.");
  }

  try {
    return await image
      .rotate() // aplica a orientação do telemóvel antes de apagar os metadados
      .resize(
        opts.square
          ? { width: opts.square, height: opts.square, fit: "cover", position: "attention" }
          : { width: OUTPUT_SIDE, height: OUTPUT_SIDE, fit: "inside", withoutEnlargement: true },
      )
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true }) // sem .keepMetadata(): GPS e EXIF ficam de fora
      .toBuffer();
  } catch (e) {
    if (/pixel limit/i.test(String((e as Error)?.message))) throw new ImageError("A foto tem dimensões demasiado grandes.");
    throw new ImageError("Não foi possível processar esta foto.");
  }
}
