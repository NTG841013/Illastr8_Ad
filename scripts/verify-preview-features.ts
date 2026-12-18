import "dotenv/config";
import { getTransformedSignedUrl } from "../lib/cloudinary/delivery";

async function verifyPreviewFeatures() {
  console.log("Verifying Headline, Smart Crop, Generative Fill, and Readable Downloads...");

  const publicId = "generations/test-gen-123_v1";
  const headline = "SUMMER SALE 50% OFF";

  // 1. Verify 1:1 with headline text overlay
  console.log("\n1. Testing 1:1 signed URL with headline overlay...");
  const url1x1 = getTransformedSignedUrl(publicId, {
    headline,
    aspectRatio: "1:1",
  });
  console.log("1:1 URL:", url1x1);
  if (!url1x1.includes("l_text:Arial_48_bold") || !url1x1.includes("g_north")) {
    throw new Error("1:1 URL missing text overlay transformation!");
  }
  console.log("✅ 1:1 Text overlay transformation verified.");

  // 1b. Verify custom color, subtext, and position overlay
  console.log("\n1b. Testing structured headline with subtext, Lime color, and South position...");
  const structuredHeadline = JSON.stringify({
    text: "DREAM BIG",
    subtext: "LIMITED EDITION",
    color: "#B8FF3B",
    position: "south",
  });
  const urlStructured = getTransformedSignedUrl(publicId, {
    headline: structuredHeadline,
    aspectRatio: "1:1",
  });
  console.log("Structured Headline URL:", urlStructured);
  if (
    !urlStructured.includes("l_text:Arial_44_bold:DREAM%20BIG") ||
    !urlStructured.includes("l_text:Arial_24:LIMITED%20EDITION") ||
    !urlStructured.includes("co_rgb:B8FF3B") ||
    !urlStructured.includes("g_south")
  ) {
    throw new Error("Structured URL missing custom color, subtext, or south gravity transformation!");
  }
  console.log("✅ Structured headline with subtext, color, and position verified.");

  // 1c. Verify custom font selection overlay
  console.log("\n1c. Testing custom font selection (Impact, Montserrat, Playfair Display)...");
  const headlineImpact = JSON.stringify({
    text: "PUNCHY DEAL",
    fontFamily: "Impact",
    color: "#FFFFFF",
    position: "north",
  });
  const urlImpact = getTransformedSignedUrl(publicId, {
    headline: headlineImpact,
    aspectRatio: "1:1",
  });
  console.log("Impact Font URL:", urlImpact);
  if (!urlImpact.includes("l_text:Impact_48_bold:PUNCHY%20DEAL")) {
    throw new Error("Impact font transformation missing from URL!");
  }

  const headlinePlayfair = JSON.stringify({
    text: "LUXURY ESSENCE",
    subtext: "EAU DE PARFUM",
    fontFamily: "Playfair Display",
    color: "#FF5CA8",
    position: "center",
  });
  const urlPlayfair = getTransformedSignedUrl(publicId, {
    headline: headlinePlayfair,
    aspectRatio: "1:1",
  });
  console.log("Playfair Font URL:", urlPlayfair);
  if (
    !urlPlayfair.includes("Playfair") ||
    !urlPlayfair.includes("co_rgb:FF5CA8") ||
    !urlPlayfair.includes("g_center")
  ) {
    throw new Error("Playfair font or center gravity transformation missing from URL!");
  }
  console.log("✅ Custom fonts (Impact, Playfair Display) verified.");

  // 1d. Verify custom font sizes (Small, Large, X-Large)
  console.log("\n1d. Testing custom font sizes (Small: 32px, Large: 56px, X-Large: 72px)...");
  const headlineSmall = JSON.stringify({
    text: "SUBTLE TAGLINE",
    fontSize: "small",
    fontFamily: "Montserrat",
    position: "north",
  });
  const urlSmall = getTransformedSignedUrl(publicId, {
    headline: headlineSmall,
    aspectRatio: "1:1",
  });
  console.log("Small Font Size URL:", urlSmall);
  if (!urlSmall.includes("l_text:Montserrat_35_bold:SUBTLE%20TAGLINE")) {
    throw new Error("Small font size transformation missing from URL!");
  }

  const headlineXLarge = JSON.stringify({
    text: "MASSIVE SALE",
    subtext: "TODAY ONLY",
    fontSize: "xlarge",
    fontFamily: "Impact",
    color: "#FFE600",
    position: "south",
  });
  const urlXLarge = getTransformedSignedUrl(publicId, {
    headline: headlineXLarge,
    aspectRatio: "1:1",
  });
  console.log("X-Large Font Size URL:", urlXLarge);
  if (
    !urlXLarge.includes("l_text:Impact_72_bold:MASSIVE%20SALE") ||
    !urlXLarge.includes("l_text:Impact_36:TODAY%20ONLY") ||
    !urlXLarge.includes("co_rgb:FFE600") ||
    !urlXLarge.includes("g_south")
  ) {
    throw new Error("X-Large font size transformations missing from URL!");
  }
  console.log("✅ Custom font sizes (Small: 32px/35px, X-Large: 72px/36px) verified.");

  // 2. Verify 4:5 Smart Crop
  console.log("\n2. Testing 4:5 signed URL with smart crop...");
  const url4x5 = getTransformedSignedUrl(publicId, {
    headline,
    aspectRatio: "4:5",
  });
  console.log("4:5 URL:", url4x5);
  if (!url4x5.includes("ar_4:5,c_fill,g_auto")) {
    throw new Error("4:5 URL missing smart crop transformation (ar_4:5,c_fill,g_auto)!");
  }
  if (!url4x5.includes("l_text:Arial_48_bold")) {
    throw new Error("4:5 URL missing text overlay transformation!");
  }
  console.log("✅ 4:5 Smart crop with text overlay verified.");

  // 3. Verify Download URL with readable filename
  console.log("\n3. Testing Download URL with readable attachment filename...");
  const downloadUrl = getTransformedSignedUrl(publicId, {
    headline,
    aspectRatio: "4:5",
    attachment: "perfume_campaign_4x5_v1",
  });
  console.log("Download URL:", downloadUrl);
  if (!downloadUrl.includes("fl_attachment:perfume_campaign_4x5_v1")) {
    throw new Error("Download URL missing fl_attachment flag with readable filename!");
  }
  console.log("✅ Download URL with readable filename verified.");

  // 4. Verify 16:9 Generative Fill transformation
  console.log("\n4. Testing 16:9 Generative Fill transformation syntax...");
  const genFillUrl = getTransformedSignedUrl(publicId, {
    transformation: [{ crop: "pad", aspect_ratio: "16:9", background: "gen_fill" }],
  });
  console.log("Generative Fill URL:", genFillUrl);
  if (!genFillUrl.includes("ar_16:9,b_gen_fill,c_pad")) {
    throw new Error("Generative Fill URL missing ar_16:9,b_gen_fill,c_pad transformation!");
  }
  console.log("✅ 16:9 Generative fill transformation verified.");

  console.log("\n🎉 All preview feature checks passed successfully!");
}

verifyPreviewFeatures().catch((e) => {
  console.error("❌ Verification failed:", e);
  process.exit(1);
});
