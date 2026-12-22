/** URL of a stored file in this app (`src/app/files/[id]/route.ts`, which proxies the API). */
export const fileUrl = (fileId: string) => `/files/${encodeURIComponent(fileId)}`;
