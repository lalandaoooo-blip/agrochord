import { createFileRoute } from '@tanstack/react-router';
import { getBackendBaseUrl } from '~/services/backend-config';

const FORWARDED_REQUEST_HEADERS: readonly string[] = [
  'accept',
  'accept-language',
  'authorization',
  'content-type',
  'cookie',
  'user-agent',
  'x-forwarded-for',
];

function stripCookieDomain(rawCookieHeader: string): string {
  return rawCookieHeader.replace(/;\s*Domain=[^;]+/gi, '');
}

function getSetCookieValues(headers: Headers): string[] {
  const headersWithSetCookie = headers as Headers & {
    getSetCookie?: () => string[];
  };
  if (typeof headersWithSetCookie.getSetCookie === 'function') {
    return headersWithSetCookie.getSetCookie();
  }
  const singleCookie = headers.get('set-cookie');
  return singleCookie ? [singleCookie] : [];
}

async function proxyApiRequest(
  request: Request,
  splatPath: string,
): Promise<Response> {
  const backendBaseUrl = getBackendBaseUrl();
  const incomingUrl = new URL(request.url);
  const normalizedSplat = splatPath.replace(/^\/+/, '');
  const upstreamUrl = `${backendBaseUrl}/api/${normalizedSplat}${incomingUrl.search}`;

  const upstreamHeaders = new Headers();
  FORWARDED_REQUEST_HEADERS.forEach((headerName) => {
    const headerValue = request.headers.get(headerName);
    if (headerValue) {
      upstreamHeaders.set(headerName, headerValue);
    }
  });

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const requestOrigin = request.headers.get('origin');
    if (requestOrigin) {
      try {
        const originUrl = new URL(requestOrigin);
        if (originUrl.host !== incomingUrl.host) {
          return Response.json(
            {
              success: false,
              statusCode: 403,
              code: 'ORIGIN_MISMATCH',
              message: 'Cross-origin request rejected',
            },
            { status: 403 },
          );
        }
      } catch {
        return Response.json(
          {
            success: false,
            statusCode: 403,
            code: 'INVALID_ORIGIN',
            message: 'Invalid origin header',
          },
          { status: 403 },
        );
      }
    }
    upstreamHeaders.set('origin', backendBaseUrl);
  }

  const canHaveBody = request.method !== 'GET' && request.method !== 'HEAD';
  const requestBody = canHaveBody ? await request.arrayBuffer() : undefined;

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method: request.method,
      headers: upstreamHeaders,
      body: requestBody && requestBody.byteLength > 0 ? requestBody : undefined,
      redirect: 'manual',
    });
  } catch {
    return Response.json(
      {
        success: false,
        statusCode: 502,
        code: 'UPSTREAM_UNAVAILABLE',
        message: 'Could not reach the Agrochord server. Please try again.',
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const contentType = upstreamResponse.headers.get('content-type');
  if (contentType) {
    responseHeaders.set('content-type', contentType);
  }
  const cacheControl = upstreamResponse.headers.get('cache-control');
  if (cacheControl) {
    responseHeaders.set('cache-control', cacheControl);
  }

  const isHttpsIncoming = incomingUrl.protocol === 'https:';
  getSetCookieValues(upstreamResponse.headers).forEach((rawCookie) => {
    let rewrittenCookie = stripCookieDomain(rawCookie);
    if (!isHttpsIncoming) {
      rewrittenCookie = rewrittenCookie.replace(/;\s*Secure/gi, '');
    }
    responseHeaders.append('set-cookie', rewrittenCookie);
  });

  const responseBody = await upstreamResponse.arrayBuffer();
  return new Response(responseBody, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}

export const Route = createFileRoute('/api/$')({
  server: {
    handlers: {
      GET: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
      POST: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
      PUT: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
      PATCH: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
      DELETE: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
      OPTIONS: async ({ request, params }) =>
        proxyApiRequest(request, params._splat ?? ''),
    },
  },
});
