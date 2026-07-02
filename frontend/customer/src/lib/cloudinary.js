export function getCloudinaryUrl(url, transforms = 'f_auto,q_auto') {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/${transforms}/`);
}
