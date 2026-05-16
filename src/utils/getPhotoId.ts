import * as ImagePicker from "expo-image-picker";

export const getPhotoId = (asset: ImagePicker.ImagePickerAsset): string => {
  const exifDate = asset.exif?.DateTimeOriginal ?? asset.exif?.DateTime ?? "";

  if (exifDate && asset.fileSize) {
    const id = `exif_${exifDate}_${asset.fileSize}`;
    // console.log("📸 [getPhotoId] EXIF+size:", id);
    return id;
  }

  if (exifDate) {
    const id = `exif_${exifDate}`;
    // console.log("📸 [getPhotoId] EXIF only:", id);
    return id;
  }

  // Priorytet 3: fileSize + fileName (brak EXIF — screenshoty, PNG)
  const fileName = asset.uri.split("/").pop() ?? asset.uri;
  if (asset.fileSize) {
    const id = `file_${fileName}_${asset.fileSize}`;
    // console.log("📸 [getPhotoId] fileName+size:", id);
    return id;
  }

  console.warn(
    "⚠️ [getPhotoId] Fallback na URI — może być niestabilne:",
    asset.uri,
  );
  return asset.uri;
};
