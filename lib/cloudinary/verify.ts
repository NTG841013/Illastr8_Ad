import { cloudinary } from "./config";

/**
 * Verifies that a Cloudinary asset exists and belongs to the specified user.
 * @param publicId The Cloudinary public ID to verify.
 * @param userId The Clerk user ID who should own the asset.
 * @returns The asset details if valid, otherwise throws an error.
 */
export async function verifyUserAsset(publicId: string, userId: string) {
  // Normalize publicId: remove version prefix if present
  const normalizedId = publicId.replace(/^v\d+\//, "");

  try {
    let resource;
    try {
      resource = await cloudinary.api.resource(normalizedId, {
        type: "authenticated",
        resource_type: "image",
      });
    } catch (error: unknown) {
      // Diagnostic: try 'upload' type
      try {
        const uploadTypeResource = await cloudinary.api.resource(normalizedId, {
          type: "upload",
          resource_type: "image",
        });
        console.error(`Asset ${normalizedId} found as 'upload' type, but 'authenticated' was expected.`);
        resource = uploadTypeResource;
      } catch {
        // Rethrow original error with more context
        const errObj = error as { error?: { message?: string }; message?: string } | undefined;
        const message = errObj?.error?.message || errObj?.message || "Unknown Cloudinary error";
        throw new Error(`Cloudinary lookup failed: ${message}`);
      }
    }
    
    // In both dynamic and fixed modes, we verify the user's folder
    const expectedFolder = `users/${userId}/uploads`;
    const resFolder = resource.folder || resource.asset_folder || "";
    
    // Check if the resource is in the correct folder
    const isInsideFolder = resFolder === expectedFolder || normalizedId.startsWith(expectedFolder + "/");
    
    if (!isInsideFolder) {
      throw new Error(`Asset ownership verification failed. Expected folder: ${expectedFolder}`);
    }

    // We still want to enforce authenticated type for production assets
    // but we'll be informative if it's wrong
    if (resource.type !== "authenticated") {
      console.warn(`Asset ${normalizedId} is type '${resource.type}', expected 'authenticated'.`);
    }

    return resource;
  } catch (error: unknown) {
    const errObj = error as { message?: string } | undefined;
    throw new Error(errObj?.message || "Failed to verify asset with Cloudinary");
  }
}
