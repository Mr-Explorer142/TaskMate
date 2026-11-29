import { useCallback, useState } from "react"
import { Loader2, RotateCcw } from "lucide-react"
import Cropper, { type Area } from "react-easy-crop"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { createCroppedAvatar } from "@/lib/cropAvatar"

interface AvatarCropDialogProps {
  open: boolean
  image: string | null
  mimeType: string | null
  onCancel: () => void
  onConfirm: (file: File) => Promise<void> | void
}

export function AvatarCropDialog({
  open,
  image,
  mimeType,
  onCancel,
  onConfirm,
}: AvatarCropDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCropAreaChange = useCallback((_: Area, pixels: Area) => {
    setCroppedArea(pixels)
  }, [])

  async function handleConfirm() {
    if (!image || !mimeType || !croppedArea || saving) {
      return
    }

    setSaving(true)
    setError(null)

    let file: File

    try {
      file = await createCroppedAvatar(image, croppedArea, mimeType)
    } catch {
      setError("The image could not be cropped. Please try again.")
      setSaving(false)
      return
    }

    try {
      await onConfirm(file)
    } catch {
      // The upload component reports upload errors to the user.
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !saving) {
          onCancel()
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-lg data-open:animate-none data-closed:animate-none"
        style={{ animation: "none" }}
      >
        <DialogHeader>
          <DialogTitle>Crop your profile picture</DialogTitle>
          <DialogDescription>
            Drag the picture and use the slider to choose the part to show in
            the circle.
          </DialogDescription>
        </DialogHeader>

        <div className="relative h-64 w-full overflow-hidden rounded-lg border border-border bg-muted sm:h-72">
          {image ? (
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              minZoom={1}
              maxZoom={3}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropAreaChange={handleCropAreaChange}
              mediaProps={{ alt: "" }}
            />
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="avatar-zoom" className="text-muted-foreground">
              Zoom
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={() => {
                setCrop({ x: 0, y: 0 })
                setZoom(1)
              }}
            >
              <RotateCcw className="size-4" />
              Reset
            </Button>
          </div>
          <input
            id="avatar-zoom"
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            disabled={saving}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="h-2 w-full cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={saving || !croppedArea}
            onClick={() => void handleConfirm()}
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {saving ? "Uploading..." : "Use this crop"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
