"use client";
import { useEffect, useState } from "react";
import { Download, QrCode } from "lucide-react";

export function QrCodeCard({ value, title, description, fileName }: { value: string; title: string; description: string; fileName: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let active = true;
    let objectUrl = "";
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=2&ecc=H&color=14213D&bgcolor=FFFFFF&data=${encodeURIComponent(new URL(value, window.location.origin).toString())}`;

    fetch(qrUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to generate QR code");
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {
        if (active) setSrc(qrUrl);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [value]);
  return <section className="rounded-2xl border border-line bg-white p-4 flex flex-col sm:flex-row items-center gap-4">
    <div className="w-40 h-40 shrink-0 rounded-xl border border-line bg-white grid place-items-center overflow-hidden">
      {src ? <img src={src} alt={`QR Code: ${title}`} className="w-full h-full object-contain" /> : <QrCode size={48} className="text-brand" />}
    </div>
    <div className="min-w-0 flex-1 text-center sm:text-right">
      <h3 className="font-extrabold">{title}</h3>
      <p className="text-sm text-muted leading-7 mt-1">{description}</p>
      {src && <a href={src} download={fileName} className="btn btn-primary mt-3 inline-flex"><Download size={16}/> تحميل QR Code</a>}
    </div>
  </section>;
}
