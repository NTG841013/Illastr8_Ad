import { cloudinary } from "./config";
import { HeadlineConfig, HeadlinePosition, parseHeadlineConfig, FONT_SIZE_OPTIONS } from "./headline";

export type { HeadlineConfig, HeadlinePosition };
export { parseHeadlineConfig, FONT_SIZE_OPTIONS };

export type AspectRatio = "1:1" | "4:5" | "16:9";

export interface DeliveryUrlOptions {
  type?: string;
  resource_type?: string;
  headline?: string | HeadlineConfig;
  aspectRatio?: AspectRatio;
  attachment?: boolean | string;
  [key: string]: unknown;
}

/**
 * Generates a signed URL for a Cloudinary asset.
 * @param publicId The Cloudinary public ID.
 * @param options Additional transformation options, including 'type'.
 * @returns The signed URL.
 */
export function getSignedUrl(publicId: string, options: Record<string, unknown> = {}) {
  const { type = "authenticated", resource_type = "image", ...otherOptions } = options;
  return cloudinary.url(publicId, {
    type: type as string,
    resource_type: resource_type as string,
    sign_url: true,
    secure: true,
    ...otherOptions,
  });
}

/**
 * Generates a signed delivery URL with smart crop, text overlay, and optional download attachment flags.
 */
export function getTransformedSignedUrl(publicId: string, options: DeliveryUrlOptions = {}) {
  const {
    type = "authenticated",
    resource_type = "image",
    headline,
    aspectRatio = "1:1",
    attachment,
    ...otherOptions
  } = options;

  if (publicId.startsWith("/") || publicId.startsWith("http")) {
    return publicId;
  }

  const transformations: Record<string, unknown>[] = [];

  // 1. Smart crop for 4:5 aspect ratio
  if (aspectRatio === "4:5") {
    transformations.push({
      crop: "fill",
      aspect_ratio: "4:5",
      gravity: "auto",
    });
  }

  // 2. Headline & optional subtext overlay (drawn directly on image without saving a new file)
  const headlineConfig = parseHeadlineConfig(headline);
  if (headlineConfig && headlineConfig.text) {
    const {
      text,
      subtext,
      color = "#FFFFFF",
      position = "north",
      fontFamily = "Arial",
      fontSize = "medium",
    } = headlineConfig;
    const cleanColor = color.startsWith("#") ? color : color.startsWith("rgb:") ? color : `#${color}`;
    const font = fontFamily || "Arial";

    const sizeConfig = FONT_SIZE_OPTIONS.find((s) => s.id === fontSize) || FONT_SIZE_OPTIONS[1];
    const baseHeadlineSize = sizeConfig.headlineSize;
    const hSize = subtext ? baseHeadlineSize : (fontSize === "medium" ? 48 : Math.round(baseHeadlineSize * 1.1));
    const sSize = sizeConfig.subtextSize;

    if (position === "south" || position === "south_west" || position === "south_east") {
      const isSouth = position === "south";
      const xOffset = isSouth ? undefined : 50;

      if (subtext) {
        const subtextY = Math.round(sSize * 1.875);
        const headlineY = Math.round(subtextY + sSize + hSize * 0.6);

        transformations.push({
          overlay: {
            font_family: font,
            font_size: hSize,
            font_weight: "bold",
            text,
          },
          color: cleanColor,
          gravity: position,
          y: headlineY,
          x: xOffset,
          width: isSouth ? 850 : 800,
          crop: "fit",
        });

        transformations.push({
          overlay: {
            font_family: font,
            font_size: sSize,
            font_weight: "normal",
            text: subtext,
          },
          color: cleanColor,
          gravity: position,
          y: subtextY,
          x: xOffset,
          width: isSouth ? 800 : 750,
          crop: "fit",
        });
      } else {
        const headlineY = Math.round(hSize * 1.04);
        transformations.push({
          overlay: {
            font_family: font,
            font_size: hSize,
            font_weight: "bold",
            text,
          },
          color: cleanColor,
          gravity: position,
          y: headlineY,
          x: xOffset,
          width: isSouth ? 850 : 800,
          crop: "fit",
        });
      }
    } else if (position === "center") {
      if (subtext) {
        const headlineY = -Math.round(hSize * 0.55);
        const subtextY = Math.round(sSize * 1.45);

        transformations.push({
          overlay: {
            font_family: font,
            font_size: hSize,
            font_weight: "bold",
            text,
          },
          color: cleanColor,
          gravity: "center",
          y: headlineY,
          width: 850,
          crop: "fit",
        });

        transformations.push({
          overlay: {
            font_family: font,
            font_size: sSize,
            font_weight: "normal",
            text: subtext,
          },
          color: cleanColor,
          gravity: "center",
          y: subtextY,
          width: 800,
          crop: "fit",
        });
      } else {
        transformations.push({
          overlay: {
            font_family: font,
            font_size: hSize,
            font_weight: "bold",
            text,
          },
          color: cleanColor,
          gravity: "center",
          width: 850,
          crop: "fit",
        });
      }
    } else {
      // Top positions: north (default), north_west, north_east
      const isNorth = position === "north";
      const xOffset = isNorth ? undefined : 50;

      const headlineY = Math.max(40, Math.round(hSize * 1.05));
      const subtextY = Math.round(headlineY + hSize + 16);

      transformations.push({
        overlay: {
          font_family: font,
          font_size: hSize,
          font_weight: "bold",
          text,
        },
        color: cleanColor,
        gravity: position,
        y: headlineY,
        x: xOffset,
        width: isNorth ? 850 : 800,
        crop: "fit",
      });

      if (subtext) {
        transformations.push({
          overlay: {
            font_family: font,
            font_size: sSize,
            font_weight: "normal",
            text: subtext,
          },
          color: cleanColor,
          gravity: position,
          y: subtextY,
          x: xOffset,
          width: isNorth ? 800 : 750,
          crop: "fit",
        });
      }
    }
  }

  // 3. Attachment flag for download with readable file name
  if (attachment) {
    const filename = typeof attachment === "string" ? attachment : "illastr8-ad";
    const cleanFilename = filename.replace(/[^a-zA-Z0-9_-]/g, "_");
    transformations.push({
      flags: `attachment:${cleanFilename}`,
    });
  }

  return cloudinary.url(publicId, {
    type: type as string,
    resource_type: resource_type as string,
    sign_url: true,
    secure: true,
    transformation: transformations.length > 0 ? transformations : undefined,
    ...otherOptions,
  });
}
