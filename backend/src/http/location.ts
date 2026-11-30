import type { Request } from 'express';

/** URL of a resource created by `request`, e.g. `http://localhost:8080/api/vehicles/4` for `POST /api/vehicles`. */
export function createdLocation(request: Request, id: number): string {
  const url = new URL(request.originalUrl, `${request.protocol}://${request.get('host')}`);
  url.pathname = `${url.pathname}/${id}`;
  return url.href;
}
