import imageCompression from "browser-image-compression";

// Compression options
const IMAGE_COMPRESSION_OPTIONS = {
  maxSizeMB: 1,
  maxWidthOrHeight: 2000,
  useWebWorker: true,
  preserveExif: false,
};

const LOGO_COMPRESSION_OPTIONS = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1000,
  useWebWorker: true,
  preserveExif: false,
};

// Allowed file types
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/jpg"];
export const ALLOWED_DOCUMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "application/pdf",
];
export const ALLOWED_LOGO_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/svg+xml",
];
export const ALLOWED_EXCEL_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

// Max file sizes in bytes
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Compress an image file
 */
export async function compressImage(file, isLogo = false) {
  if (!file) return null;

  // Skip compression for SVG files
  if (file.type === "image/svg+xml") {
    return file;
  }

  // Skip compression for PDF files
  if (file.type === "application/pdf") {
    return file;
  }

  const options = isLogo ? LOGO_COMPRESSION_OPTIONS : IMAGE_COMPRESSION_OPTIONS;

  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (error) {
    console.error("Image compression failed:", error);
    return file; // Return original file if compression fails
  }
}

/**
 * Validate file type
 */
export function validateFileType(file, allowedTypes) {
  if (!file) return { valid: false, message: "No file provided" };

  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: `Invalid file type. Allowed: ${allowedTypes
        .map((t) => t.split("/")[1])
        .join(", ")}`,
    };
  }

  return { valid: true, message: "" };
}

/**
 * Validate file size
 */
export function validateFileSize(file, maxSize = MAX_FILE_SIZE) {
  if (!file) return { valid: false, message: "No file provided" };

  if (file.size > maxSize) {
    const sizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      message: `File too large. Maximum size: ${sizeMB}MB`,
    };
  }

  return { valid: true, message: "" };
}

/**
 * Get file preview URL
 */
export function getFilePreview(file) {
  if (!file) return null;
  return URL.createObjectURL(file);
}

/**
 * Revoke file preview URL to prevent memory leaks
 */
export function revokeFilePreview(url) {
  if (url && url.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Convert file to base64
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Get file extension from name
 */
export function getFileExtension(filename) {
  return filename.split(".").pop().toLowerCase();
}

/**
 * Generate unique filename
 */
export function generateUniqueFilename(originalName, prefix = "") {
  const ext = getFileExtension(originalName);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `${prefix}${timestamp}-${random}.${ext}`;
}

/**
 * Check if file is an image
 */
export function isImageFile(file) {
  return file && file.type.startsWith("image/");
}

/**
 * Check if file is a PDF
 */
export function isPdfFile(file) {
  return file && file.type === "application/pdf";
}

/**
 * Download template file
 */
export function downloadTemplate(templateUrl, filename) {
  const link = document.createElement("a");
  link.href = templateUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default {
  compressImage,
  validateFileType,
  validateFileSize,
  getFilePreview,
  revokeFilePreview,
  fileToBase64,
  formatFileSize,
  getFileExtension,
  generateUniqueFilename,
  isImageFile,
  isPdfFile,
  downloadTemplate,
};
