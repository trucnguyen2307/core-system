import { environment } from 'src/environments/environment';

export function normalizeImageUrl(url: string | null | undefined, fallback = 'assets/images/noimage.png'): string {
  if (!url) return fallback;
  if (url.includes('localhost:3000')) {
    return url.replace(/https?:\/\/localhost:3000/, environment.apiSocket);
  }
  if (url.startsWith('http')) return url;
  if (url.startsWith('uploads/')) return `${environment.apiSocket}/${url}`;
  return url;
}
