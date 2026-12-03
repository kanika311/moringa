/**
 * Converts any browser-supported image File (PNG, JPG, WebP, etc.) into an
 * optimized WebP File client-side before uploading.
 */
export async function convertImageToWebP(
  file: File,
  options: { maxWidth?: number; quality?: number } = {}
): Promise<File> {
  const maxWidth = options.maxWidth ?? 1600;
  const quality = options.quality ?? 0.85;

  if (typeof window === 'undefined' || file.type === 'image/svg+xml') {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          return resolve(file);
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) return resolve(file);
            const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';
            resolve(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
          },
          'image/webp',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadMediaAsWebP(
  file: File,
  folder = 'moringa-store'
): Promise<{ url: string; publicId: string }> {
  const webpFile = await convertImageToWebP(file);
  const fd = new FormData();
  fd.append('file', webpFile);
  fd.append('folder', folder);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: fd,
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok || !json.data?.url) {
    throw new Error(json.message || 'Image upload failed');
  }
  return json.data as { url: string; publicId: string };
}
