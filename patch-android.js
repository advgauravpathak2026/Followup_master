const fs = require("fs");
const path = require("path");

const manifestPath = path.join("android", "app", "src", "main", "AndroidManifest.xml");
if (!fs.existsSync(manifestPath)) {
  console.error("AndroidManifest.xml not found at", manifestPath);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, "utf8");

const permissions = [
  '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.INTERNET" />'
];

for (const perm of permissions) {
  if (!xml.includes(perm)) {
    xml = xml.replace("</manifest>", `    ${perm}\n</manifest>`);
  }
}

const queriesBlock = `    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
    </queries>`;

if (!xml.includes("android.speech.RecognitionService")) {
  xml = xml.replace("</manifest>", `${queriesBlock}\n</manifest>`);
}

fs.writeFileSync(manifestPath, xml, "utf8");
console.log("Patched AndroidManifest.xml with RECORD_AUDIO, POST_NOTIFICATIONS, and RecognitionService queries.");

// Apply custom icon-512.png to Android launcher mipmap folders
const iconSrc = path.join("www", "icon-512.png");
if (fs.existsSync(iconSrc)) {
  const resDir = path.join("android", "app", "src", "main", "res");
  const densities = ["mipmap-mdpi", "mipmap-hdpi", "mipmap-xhdpi", "mipmap-xxhdpi", "mipmap-xxxhdpi"];
  for (const d of densities) {
    const dir = path.join(resDir, d);
    if (fs.existsSync(dir)) {
      for (const target of ["ic_launcher.png", "ic_launcher_round.png", "ic_launcher_foreground.png"]) {
        const dest = path.join(dir, target);
        if (fs.existsSync(dest)) {
          fs.copyFileSync(iconSrc, dest);
        }
      }
    }
  }
  console.log("Copied custom robot icon into Android mipmap launcher icons.");
}
