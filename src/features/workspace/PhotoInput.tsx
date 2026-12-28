import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { usePreferences } from "@/contexts/Preferences";

type PhotoInputProps = {
  initial?: string;
  cover?: boolean;
  onBusy: (busy: boolean) => void;
};

// Keep uploads small enough for the browser's local storage quota.
async function thumbnail(file: File, size: number) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.82);
  } finally {
    bitmap.close();
  }
}

export default function PhotoInput({ initial = "", cover, onBusy }: PhotoInputProps) {
  const { t } = usePreferences();
  const input = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState(initial);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function selectImage(file: File) {
    setError("");
    setLoading(true);
    onBusy(true);
    try {
      if (file.size > 10 * 1024 * 1024) {
        setError(t("Maximum size: 10 MB", "Максимальный размер: 10 МБ", "Eng katta hajm: 10 MB"));
        return;
      }
      setImage(await thumbnail(file, cover ? 800 : 420));
    } catch {
      setError(t("Choose a valid photo", "Выберите другое фото", "Yaroqli rasmni tanlang"));
    } finally {
      setLoading(false);
      onBusy(false);
    }
  }

  return (
    <div className={`wide photo-input ${cover ? "cover" : ""}`}>
      <input type="hidden" name="photo" value={image} />
      <input
        type="file"
        ref={input}
        hidden
        accept="image/png,image/jpeg,image/webp"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void selectImage(file);
          event.target.value = "";
        }}
      />
      {image ? <img alt="" src={image} /> : <div className="photo-placeholder"><Camera size={26} /></div>}
      <div className="photo-controls">
        <button type="button" disabled={loading} onClick={() => input.current?.click()}>
          {cover
            ? t("Upload cover", "Загрузить обложку", "Muqova yuklash")
            : t("Upload photo", "Загрузить фото", "Rasm yuklash")}
        </button>
        {image && (
          <button type="button" disabled={loading} onClick={() => { setImage(""); setError(""); }}>
            {t("Remove", "Убрать", "Olib tashlash")}
          </button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
