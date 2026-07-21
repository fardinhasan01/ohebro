export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
}

interface CloudinarySuccessResponse {
  public_id?: string;
  secure_url?: string;
  width?: number;
  height?: number;
  format?: string;
}

interface CloudinaryErrorResponse {
  error?: {
    message?: string;
  };
}

interface CloudinaryUploadConfig {
  cloudName: string;
  uploadPreset: string;
  uploadUrl: string;
}

const CLOUDINARY_IMAGE_UPLOAD_PATH = 'image/upload';

function readCloudinaryConfig(): CloudinaryUploadConfig {
  const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const missingVariables: string[] = [];

  if (!CLOUD_NAME) {
    missingVariables.push('VITE_CLOUDINARY_CLOUD_NAME');
  }

  if (!UPLOAD_PRESET) {
    missingVariables.push('VITE_CLOUDINARY_UPLOAD_PRESET');
  }

  if (missingVariables.length > 0) {
    throw new Error(
      `Cloudinary configuration is missing: ${missingVariables.join(', ')}`
    );
  }

  return {
    cloudName: CLOUD_NAME,
    uploadPreset: UPLOAD_PRESET,
    uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${CLOUDINARY_IMAGE_UPLOAD_PATH}`,
  };
}

function createCloudinaryUploadError(params: {
  status: number;
  responseBody: string;
  uploadUrl: string;
  uploadPreset: string;
  cloudinaryMessage?: string;
  reason: string;
}): Error {
  const { status, responseBody, uploadUrl, uploadPreset, cloudinaryMessage, reason } = params;

  return new Error(
    [
      `Cloudinary upload failed (${reason}).`,
      `HTTP status: ${status}`,
      `Cloudinary error: ${cloudinaryMessage || 'Unavailable'}`,
      `Response body: ${responseBody || 'Empty response body'}`,
      `Upload URL: ${uploadUrl}`,
      `Upload preset: ${uploadPreset}`,
    ].join('\n')
  );
}

function logCloudinaryRequestDetails(file: File, uploadUrl: string, cloudName: string, uploadPreset: string) {
  if (!import.meta.env.DEV) {
    return;
  }

  console.log('Cloud Name:', cloudName);
  console.log('Upload Preset:', uploadPreset);
  console.log('Uploading file:', file.name);
  console.log('File size:', file.size);
  console.log('Request URL:', uploadUrl);
}

function parseCloudinaryResponse(responseText: string): {
  parsed?: CloudinarySuccessResponse & CloudinaryErrorResponse;
  parseError?: string;
} {
  if (!responseText.trim()) {
    return {};
  }

  try {
    return {
      parsed: JSON.parse(responseText) as CloudinarySuccessResponse & CloudinaryErrorResponse,
    };
  } catch (error) {
    return {
      parseError: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function uploadFileToCloudinary(
  file: File | null | undefined,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (!file) {
    throw new Error('Cloudinary upload failed: file is missing.');
  }

  if (!(file instanceof File)) {
    throw new Error('Cloudinary upload failed: the provided value is not a valid File.');
  }

  const { cloudName, uploadPreset, uploadUrl } = readCloudinaryConfig();

  logCloudinaryRequestDetails(file, uploadUrl, cloudName, uploadPreset);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  return await new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl);
    xhr.timeout = 120000;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded * 100) / event.total));
      }
    };

    xhr.onload = () => {
      const responseText = xhr.responseText || '';
      const { parsed, parseError } = parseCloudinaryResponse(responseText);

      if (xhr.status >= 200 && xhr.status < 300) {
        if (!parsed?.public_id || !parsed?.secure_url) {
          reject(
            createCloudinaryUploadError({
              status: xhr.status,
              responseBody: responseText,
              uploadUrl,
              uploadPreset,
              reason: parseError
                ? `invalid JSON response: ${parseError}`
                : 'successful response missing public_id or secure_url',
            })
          );
          return;
        }

        resolve({
          public_id: parsed.public_id,
          secure_url: parsed.secure_url,
          width: parsed.width ?? 0,
          height: parsed.height ?? 0,
          format: parsed.format ?? '',
        });
        return;
      }

      reject(
        createCloudinaryUploadError({
          status: xhr.status,
          responseBody: responseText,
          uploadUrl,
          uploadPreset,
          cloudinaryMessage: parsed?.error?.message,
          reason: parseError ? `invalid JSON response: ${parseError}` : 'Cloudinary returned an error response',
        })
      );
    };

    xhr.onerror = () => {
      reject(
        createCloudinaryUploadError({
          status: xhr.status || 0,
          responseBody: xhr.responseText || '',
          uploadUrl,
          uploadPreset,
          reason: 'network error',
        })
      );
    };

    xhr.ontimeout = () => {
      reject(
        createCloudinaryUploadError({
          status: xhr.status || 0,
          responseBody: xhr.responseText || '',
          uploadUrl,
          uploadPreset,
          reason: 'timeout',
        })
      );
    };

    xhr.send(formData);
  });
}
