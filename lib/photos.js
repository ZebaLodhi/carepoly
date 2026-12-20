// Daycare photos live in the private 'provider-photos' storage bucket.
// providers.photos stores each file's path ("<providerId>/<uuid>.jpg").
// Older rows may still hold full public URLs from before the bucket was
// made private; photoPath() turns those into paths too.

export const PHOTO_BUCKET = 'provider-photos';
const PUBLIC_MARKER = `/storage/v1/object/public/${PHOTO_BUCKET}/`;

export function photoPath(entry) {
  const value = String(entry || '');
  const i = value.indexOf(PUBLIC_MARKER);
  return i === -1 ? value : decodeURIComponent(value.slice(i + PUBLIC_MARKER.length).split('?')[0]);
}

/**
 * Short-lived links (1 hour) for showing photos to their owner or an admin.
 * `db` must be the server-side service client. Returns [{ entry, path, url }]
 * in the same order as `entries`; url is null if a file can't be signed.
 */
export async function signedPhotoUrls(db, entries) {
  const list = (entries || []).map(entry => ({ entry, path: photoPath(entry) }));
  if (!db || !list.length) return list.map(p => ({ ...p, url: null }));
  const { data, error } = await db.storage.from(PHOTO_BUCKET).createSignedUrls(list.map(p => p.path), 3600);
  if (error) {
    console.error('Could not sign photo links:', error.message);
    return list.map(p => ({ ...p, url: null }));
  }
  return list.map((p, i) => ({ ...p, url: data?.[i]?.signedUrl || null }));
}
