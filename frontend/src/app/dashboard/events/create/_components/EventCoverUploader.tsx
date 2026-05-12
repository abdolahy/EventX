"use client";

import { useRef, useState } from "react";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { API_URL } from "@/lib/api";
import { toast } from "sonner";

type Props = {
  value: string | undefined;
  onChange: (url: string | undefined) => void;
};

export function EventCoverUploader({ value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const upload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
      const res = await fetch(`${API_URL}/uploads`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json() as { url: string };
      onChange(data.url);
      toast.success("Cover image uploaded");
    } catch {
      toast.error("Failed to upload image. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void upload(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }}
      />

      {value ? (
        <div className="relative h-52 overflow-hidden group" style={{ borderRadius: 2 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Event cover preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors"
              style={{ background: 'rgba(26,140,255,0.9)', borderRadius: 2 }}
            >
              <iconRegistry.upload className="w-4 h-4" />
              Change
            </button>
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-colors"
              style={{ background: 'rgba(239,68,68,0.85)', borderRadius: 2 }}
            >
              <iconRegistry.trash className="w-4 h-4" />
              Remove
            </button>
          </div>
          <div
            className="absolute bottom-0 inset-x-0 h-12 pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)' }}
          />
          <p className="absolute bottom-2 right-3 text-xs text-white/70 pointer-events-none">Cover image</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className="w-full h-52 flex flex-col items-center justify-center transition-all"
          style={{
            border: `2px dashed ${dragging ? '#1a8cff' : '#1e2235'}`,
            background: dragging ? 'rgba(26,140,255,0.06)' : 'rgba(13,15,26,0.6)',
            borderRadius: 2,
          }}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <iconRegistry.loader className="w-8 h-8 animate-spin" style={{ color: '#1a8cff' }} />
              <p className="text-sm font-medium" style={{ color: '#8a8fa8' }}>Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 pointer-events-none">
              <div
                className="h-14 w-14 flex items-center justify-center"
                style={{ background: 'rgba(26,140,255,0.12)', borderRadius: 2 }}
              >
                <iconRegistry.image className="w-7 h-7" style={{ color: '#1a8cff' }} />
              </div>
              <div className="text-center">
                <p className="font-semibold text-white">Upload Event Cover</p>
                <p className="text-sm mt-1" style={{ color: '#8a8fa8' }}>Drag & drop or click to browse</p>
                <p className="text-xs mt-1" style={{ color: '#8a8fa8' }}>JPG, PNG, WebP · Max 5MB · Recommended 1200×630</p>
              </div>
            </div>
          )}
        </button>
      )}
    </div>
  );
}
