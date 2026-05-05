import { HttpContextToken } from '@angular/common/http';

/** Skip cache read/write for this request. */
export const SKIP_HTTP_CACHE = new HttpContextToken<boolean>(() => false);
