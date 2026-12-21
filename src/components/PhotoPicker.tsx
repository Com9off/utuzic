"use client";

import { useRef, useState } from "react";

/**
 * Choisir une photo : elle est recadrée au centre et allégée dans le téléphone (JPEG),
 * puis envoyée avec le formulaire. Carré pour la photo de profil, 3:1 pour la couverture.
 */
export function PhotoPicker({
  name,
  label,
  shape,
  initialUrl,
}: {
  name: string;
  label: string;
  shape: "round" | "cover";
  initialUrl: string | null;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);
  const [w, h] = shape === "round" ? [480, 480] : [1500, 500];

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choisis une image (JPEG, PNG, HEIC…).");
      input.value = "";
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.max(w / bitmap.width, h / bitmap.height);
      const sw = w / scale;
      const sh = h / scale;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
      if (!blob) throw new Error("toBlob");
      const dt = new DataTransfer();
      dt.items.add(new File([blob], `${name}.jpg`, { type: "image/jpeg" }));
      input.files = dt.files;
      setPreview(URL.createObjectURL(blob));
    } catch {
      setError("Impossible de lire cette photo. Essaie avec une autre.");
      input.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-1.5 text-xs text-soft">
      <span>{label}</span>
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className={`relative flex items-center justify-center overflow-hidden border border-dashed border-line-strong bg-surface text-sm font-semibold text-ink ${
          shape === "round" ? "size-24 self-start rounded-full" : "aspect-[3/1] w-full rounded-2xl"
        }`}
        style={
          preview
            ? { backgroundImage: `url(${preview})`, backgroundSize: "cover", backgroundPosition: "center" }
            : shape === "cover"
              ? { backgroundImage: "radial-gradient(120% 140% at 90% 0%, #3a0d6b, #0e0a1f 70%)" }
              : undefined
        }
      >
        <span className="rounded-full bg-black/55 px-3 py-1.5 text-[13px] text-white">{preview ? "Changer" : "Ajouter"}</span>
      </button>
      <input ref={fileInput} type="file" name={name} accept="image/*" onChange={onPick} className="sr-only" tabIndex={-1} aria-label={label} />
      {error && <span role="alert" className="text-blood">{error}</span>}
    </div>
  );
}
