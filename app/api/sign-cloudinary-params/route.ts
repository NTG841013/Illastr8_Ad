import { cloudinary } from "@/lib/cloudinary/config";
import { requireUserId } from "@/lib/auth";

export async function POST(request: Request) {
  const userId = await requireUserId();
  const body = await request.json();
  const paramsToSign = body.paramsToSign as Record<string, string | number>;

  if (!paramsToSign) {
    return Response.json({ error: "Missing paramsToSign" }, { status: 400 });
  }

  // Enforce folder and type for security if provided by the client
  const expectedFolder = `users/${userId}/uploads`;
  const expectedType = "authenticated";
  const expectedResourceType = "image";

  if (paramsToSign.folder && paramsToSign.folder !== expectedFolder) {
    return Response.json({ error: "Invalid folder" }, { status: 403 });
  }

  if (paramsToSign.type && paramsToSign.type !== expectedType) {
    return Response.json({ error: "Invalid type" }, { status: 403 });
  }

  // Only sign what the client sent. 
  // resource_type is NEVER signed.
  // type is only signed if it's in paramsToSign.
  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET!
  );

  return Response.json({ signature });
}
