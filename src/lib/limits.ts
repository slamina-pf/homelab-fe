/**
 * Largest profile picture the app sends on (the API's own limit is 25 MiB). Pictures go
 * through a Server Action, whose body limit in next.config.ts must stay above this.
 */
export const AVATAR_MAX_BYTES = 10 * 1024 * 1024;
