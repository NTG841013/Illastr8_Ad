"use client";

import { CldUploadWidget, type CloudinaryUploadWidgetResults, type CloudinaryUploadWidgetOptions } from "next-cloudinary";
import { Upload } from "lucide-react";
import { ReactNode } from "react";

interface ProductUploadProps {
  userId: string;
  onSuccess: (result: CloudinaryUploadWidgetResults) => void;
  children?: ReactNode;
}

export function ProductUpload({ userId, onSuccess, children }: ProductUploadProps) {
  const options = {
    folder: `users/${userId}/uploads`,
    resourceType: "image",
    type: "authenticated",
    clientAllowedFormats: ["jpg", "png", "webp"],
    maxFileSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  } as CloudinaryUploadWidgetOptions;

  return (
    <CldUploadWidget
      signatureEndpoint="/api/sign-cloudinary-params"
      uploadPreset="ml_default"
      onSuccess={onSuccess}
      options={options}
    >
      {({ open }) => {
        if (children) {
          return <div onClick={() => open()}>{children}</div>;
        }
        return (
          <button
            onClick={() => open()}
            className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-pink/30 rounded-3xl hover:bg-pink/5 transition-colors group"
          >
            <div className="w-14 h-14 rounded-full border-2 border-pink/30 flex items-center justify-center group-hover:scale-110 transition-transform bg-chalk shadow-sm">
              <Upload className="w-7 h-7 text-pink" />
            </div>
            <div className="mt-6 space-y-2">
              <p className="font-headline font-bold text-sm uppercase tracking-widest text-ink">
                Upload Photo
              </p>
              <p className="text-[10px] font-bold opacity-30 uppercase tracking-wider text-ink">
                JPG, PNG or WebP up to 10MB
              </p>
            </div>
          </button>
        );
      }}
    </CldUploadWidget>
  );
}
