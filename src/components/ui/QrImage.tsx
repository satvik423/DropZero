"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrImage({ value, size = 176 }: { value: string; size?: number }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      color: { dark: "#0a0a0a", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div
      className="grid place-items-center rounded-xl border border-neutral-200 bg-white p-2.5"
      style={{ width: size, height: size }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Room QR code" width={size - 20} height={size - 20} />
      ) : (
        <div className="h-full w-full animate-pulse rounded-lg bg-neutral-100" />
      )}
    </div>
  );
}
