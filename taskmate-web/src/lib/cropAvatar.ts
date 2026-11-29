import type { Area } from "react-easy-crop"

export const AVATAR_OUTPUT_SIZE = 400

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("The image could not be opened."))
    image.src = src
  })
}

export async function createCroppedAvatar(
  imageSrc: string,
  crop: Area,
  mimeType: string
): Promise<File> {
  const image = await loadImage(imageSrc)
  const size = Math.max(1, Math.min(Math.round(crop.width), AVATAR_OUTPUT_SIZE))
  const canvas = document.createElement("canvas")

  canvas.width = size
  canvas.height = size

  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Image cropping is not supported by this browser.")
  }

  if (mimeType === "image/jpeg") {
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, size, size)
  }

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    size,
    size
  )

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result)
        } else {
          reject(new Error("The image could not be cropped."))
        }
      },
      mimeType,
      0.92
    )
  })

  const extension = EXTENSIONS[mimeType] ?? "jpg"

  return new File([blob], `avatar.${extension}`, {
    type: mimeType,
    lastModified: Date.now(),
  })
}
