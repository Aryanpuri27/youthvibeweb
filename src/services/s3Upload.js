// S3 Upload utilities for YouthVibe Registration System
// Uses pre-signed URLs for secure client-side uploads

import { 
  S3Client, 
  PutObjectCommand, 
  GetObjectCommand,
  DeleteObjectCommand,
  CopyObjectCommand 
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize S3 Client
const s3Client = new S3Client({
  region: import.meta.env.VITE_AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = import.meta.env.VITE_AWS_S3_BUCKET || 'youthvibe-registrations';

// Folder structure
const FOLDERS = {
  DRAFT: 'draft',
  FINAL: 'final',
};

// File types
const FILE_TYPES = {
  ID_CARD: 'id-card',
  BONAFIDE: 'bonafide',
  TEAM_LOGO: 'team-logo',
  MEMBERS_EXCEL: 'members',
  RECEIPT: 'receipt',
};

/**
 * Generate a unique file key for S3
 */
export function generateFileKey(registrationId, fileType, extension, isDraft = true) {
  const folder = isDraft ? FOLDERS.DRAFT : FOLDERS.FINAL;
  const timestamp = Date.now();
  return `${folder}/${registrationId}/${fileType}-${timestamp}.${extension}`;
}

/**
 * Get pre-signed URL for uploading a file
 */
export async function getUploadUrl(fileKey, contentType, expiresIn = 3600) {
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fileKey,
    ContentType: contentType,
    // Server-side encryption
    ServerSideEncryption: 'AES256',
  });

  try {
    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return {
      uploadUrl: url,
      fileKey,
      publicUrl: `https://${BUCKET_NAME}.s3.${import.meta.env.VITE_AWS_REGION}.amazonaws.com/${fileKey}`,
    };
  } catch (error) {
    console.error('Error generating upload URL:', error);
    throw new Error('Failed to generate upload URL');
  }
}

/**
 * Get pre-signed URL for downloading/viewing a file
 */
export async function getDownloadUrl(fileKey, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: fileKey,
  });

  try {
    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Error generating download URL:', error);
    throw new Error('Failed to generate download URL');
  }
}

/**
 * Upload file directly to S3 using pre-signed URL
 */
export async function uploadFileToS3(file, registrationId, fileType) {
  const extension = file.name.split('.').pop().toLowerCase();
  const fileKey = generateFileKey(registrationId, fileType, extension, true);

  try {
    // Get pre-signed upload URL
    const { uploadUrl, publicUrl } = await getUploadUrl(fileKey, file.type);

    // Upload file using fetch
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return {
      success: true,
      fileKey,
      publicUrl,
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Move files from draft to final folder
 */
export async function moveDraftToFinal(registrationId, fileKeys) {
  const results = [];

  for (const oldKey of fileKeys) {
    const newKey = oldKey.replace(FOLDERS.DRAFT, FOLDERS.FINAL);

    try {
      // Copy to new location
      const copyCommand = new CopyObjectCommand({
        Bucket: BUCKET_NAME,
        CopySource: `${BUCKET_NAME}/${oldKey}`,
        Key: newKey,
        ServerSideEncryption: 'AES256',
      });

      await s3Client.send(copyCommand);

      // Delete old file
      const deleteCommand = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: oldKey,
      });

      await s3Client.send(deleteCommand);

      results.push({
        oldKey,
        newKey,
        success: true,
      });
    } catch (error) {
      console.error(`Error moving file ${oldKey}:`, error);
      results.push({
        oldKey,
        newKey,
        success: false,
        error: error.message,
      });
    }
  }

  return results;
}

/**
 * Delete a file from S3
 */
export async function deleteFile(fileKey) {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: fileKey,
    });

    await s3Client.send(command);
    return { success: true };
  } catch (error) {
    console.error('Error deleting file:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Upload with progress tracking (for UI feedback)
 */
export async function uploadWithProgress(file, registrationId, fileType, onProgress) {
  const extension = file.name.split('.').pop().toLowerCase();
  const fileKey = generateFileKey(registrationId, fileType, extension, true);

  try {
    const { uploadUrl, publicUrl } = await getUploadUrl(fileKey, file.type);

    // Use XMLHttpRequest for progress tracking
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress?.(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          resolve({
            success: true,
            fileKey,
            publicUrl,
          });
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.open('PUT', uploadUrl);
      xhr.setRequestHeader('Content-Type', file.type);
      xhr.send(file);
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

export default {
  getUploadUrl,
  getDownloadUrl,
  uploadFileToS3,
  uploadWithProgress,
  moveDraftToFinal,
  deleteFile,
  generateFileKey,
  FILE_TYPES,
  FOLDERS,
};
