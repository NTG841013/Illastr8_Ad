import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { verifyUserAsset } from "../lib/cloudinary/verify";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function checkUploads() {
  console.log("Checking Cloudinary security constraints...");

  const testUserId = "test-user-123";
  const testFolder = `users/${testUserId}/uploads`;
  const testPublicId = `${testFolder}/security-check-${Date.now()}`;

  // 1. Upload a test asset with 'authenticated' type
  console.log(`\n1. Uploading test asset to ${testPublicId}...`);
  const uploadResult = await cloudinary.uploader.upload(
    "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    {
      public_id: testPublicId.split("/").pop(),
      folder: testFolder,
      type: "authenticated",
    }
  );
  console.log("✅ Uploaded successfully.");

  // 1b. Verify with verifyUserAsset
  console.log("\n1b. Verifying with verifyUserAsset...");
  try {
    const verified = await verifyUserAsset(testPublicId, testUserId);
    console.log(`✅ verifyUserAsset succeeded for ${verified.public_id}`);
  } catch (e: any) {
    console.error(`❌ verifyUserAsset failed: ${e.message}`);
    process.exit(1);
  }

  const authenticatedUrl = uploadResult.secure_url;
  
  // 2. Try to access WITHOUT signature
  console.log(`\n2. Accessing WITHOUT signature: ${authenticatedUrl}`);
  // Robustly strip the s--...-- signature
  const unsignedUrl = authenticatedUrl.replace(/\/s--.*?--\//, "/");
  console.log(`URL without signature: ${unsignedUrl}`);
  
  try {
    const res = await fetch(unsignedUrl);
    if (res.status === 401 || res.status === 403 || res.status === 404) {
       console.log(`✅ Refused as expected (Status: ${res.status})`);
    } else {
       console.error(`❌ ERROR: Unsigned access allowed! (Status: ${res.status})`);
       process.exit(1);
    }
  } catch (e) {
    console.log("✅ Refused as expected (Fetch failed)");
  }

  // 3. Try to access WITH valid signature for ANOTHER asset
  console.log("\n3. Accessing with signature for ANOTHER asset...");
  const otherPublicId = `${testFolder}/other-asset`;
  const otherSignedUrl = cloudinary.url(otherPublicId, {
    type: "authenticated",
    sign_url: true,
  });
  const otherSignature = otherSignedUrl.match(/\/s--([^\/]+)\//)?.[1];
  
  if (otherSignature) {
    const hijackedUrl = unsignedUrl.replace(/\/(v\d+\/)/, `/s--${otherSignature}--/$1`);
    console.log(`Trying hijacked URL: ${hijackedUrl}`);
    const res = await fetch(hijackedUrl);
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      console.log(`✅ Refused as expected (Status: ${res.status})`);
    } else {
      console.error(`❌ ERROR: Signature hijacking allowed! (Status: ${res.status})`);
      process.exit(1);
    }
  } else {
    console.log("Skipping hijacking test (couldn't generate signature)");
  }

  // 4. Try to upload WITHOUT signature (unsigned)
  console.log("\n4. Attempting unsigned upload...");
  const unsignedUploadUrl = `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append("file", "https://res.cloudinary.com/demo/image/upload/sample.jpg");
  formData.append("upload_preset", "unsigned_preset_that_should_not_exist_or_be_locked");
  
  const uploadRes = await fetch(unsignedUploadUrl, {
    method: "POST",
    body: formData,
  });
  
  if (!uploadRes.ok) {
    console.log(`✅ Unsigned upload refused (Status: ${uploadRes.status})`);
  } else {
    console.warn("⚠️  Unsigned upload succeeded. Ensure your default/unsigned presets are locked down if this is unexpected.");
  }

  console.log("\nAll security checks completed.");
  
  // Cleanup
  console.log(`\nCleaning up ${uploadResult.public_id}...`);
  await cloudinary.uploader.destroy(uploadResult.public_id, { type: "authenticated" });
  console.log("✅ Cleaned up.");
}

checkUploads().catch(console.error);
