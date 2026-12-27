export const API_ACTIVITY_EVENT = 'vitasyn:api-activity';
export const SESSION_EXPIRED_EVENT = 'vitasyn:session-expired';

export async function authenticatedFetch(
  apiUrl: string,
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const response = await fetch(input, init);
  let requestUrl: URL;
  try {
    requestUrl = new URL(
      input instanceof Request ? input.url : String(input),
      window.location.origin
    );
  } catch {
    return response;
  }

  const requestHeaders = new Headers(input instanceof Request ? input.headers : undefined);
  if (init?.headers) {
    new Headers(init.headers).forEach((value, name) => requestHeaders.set(name, value));
  }
  const apiOrigin = new URL(apiUrl, window.location.origin).origin;
  const isAuthenticatedApiCall = requestUrl.origin === apiOrigin
    && requestUrl.pathname.startsWith('/api/')
    && requestHeaders.get('Authorization')?.startsWith('Bearer ') === true;
  if (isAuthenticatedApiCall && requestUrl.pathname !== '/api/auth/logout') {
    window.dispatchEvent(new Event(
      response.status === 401 ? SESSION_EXPIRED_EVENT : API_ACTIVITY_EVENT
    ));
  }
  return response;
}
