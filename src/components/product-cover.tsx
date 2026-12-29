
"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

type ProductCoverProps = {
  src?: string | null;
  alt: string;
  className?: string;
  iconSize?: number;
};

export function ProductCover({
  src,
  alt,
  className = "",
  iconSize = 40,
}: ProductCoverProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-[#EEF1F6] to-[#E8EDF5] ${className}`}>
        <div className="w-16 h-16 rounded-2xl bg-white shadow-soft text-brand grid place-items-center">
          <FileText size={iconSize} />
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-gray-100 ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
