export default defineContentScript({
  matches: ['https://*.hoyolab.com/*'],
  world: 'MAIN',
  runAt: 'document_start',
  main() {
    const POST_SOURCE = 'GENSHIN_HELPER_INTERCEPT';

    function extractMeta(url: string, requestBody?: string) {
      const meta: { role_id?: string; server?: string } = {};
      try {
        const parsedUrl = new URL(url, window.location.origin);
        const qRole = parsedUrl.searchParams.get('role_id');
        const qServer = parsedUrl.searchParams.get('server');
        if (qRole) meta.role_id = qRole;
        if (qServer) meta.server = qServer;
      } catch {
        // Ignore invalid URL
      }
      if (requestBody) {
        try {
          const bodyObj = JSON.parse(requestBody) as { role_id?: string; server?: string };
          if (bodyObj.role_id) meta.role_id = String(bodyObj.role_id);
          if (bodyObj.server) meta.server = String(bodyObj.server);
        } catch {
          // Ignore non-JSON body
        }
      }
      return meta;
    }

    function handleApiPayload(url: string, json: unknown, requestBody?: string) {
      if (!json || typeof json !== 'object') return;
      const record = json as { retcode?: number; data?: Record<string, unknown> };
      if (record.retcode !== 0 || !record.data) return;

      const meta = extractMeta(url, requestBody);

      if (url.includes('/game_record/genshin/api/character/detail')) {
        const list = record.data.list ?? record.data.avatars;
        if (Array.isArray(list) && list.length > 0) {
          window.postMessage(
            {
              source: POST_SOURCE,
              kind: 'character_detail',
              details: list,
              meta,
            },
            window.location.origin,
          );
        }
      } else if (url.includes('/game_record/genshin/api/character')) {
        const avatars = record.data.avatars ?? record.data.list;
        if (Array.isArray(avatars) && avatars.length > 0) {
          window.postMessage(
            {
              source: POST_SOURCE,
              kind: 'character_list',
              avatars,
              meta,
            },
            window.location.origin,
          );
        }
      } else if (url.includes('/game_record/genshin/api/index')) {
        const role = record.data.role as Record<string, unknown> | undefined;
        if (role) {
          window.postMessage(
            {
              source: POST_SOURCE,
              kind: 'index',
              role,
              meta,
            },
            window.location.origin,
          );
        }
      }
    }

    // 1. Intercept window.fetch
    const origFetch = window.fetch;
    window.fetch = async function (...args: Parameters<typeof fetch>) {
      const response = await origFetch.apply(this, args);
      try {
        const req = args[0];
        const url = typeof req === 'string' ? req : req instanceof Request ? req.url : '';
        if (url.includes('/game_record/genshin/api/')) {
          const init = args[1];
          const bodyStr = typeof init?.body === 'string' ? init.body : undefined;
          response
            .clone()
            .json()
            .then((json) => handleApiPayload(url, json, bodyStr))
            .catch(() => {});
        }
      } catch {
        // Never break host page
      }
      return response;
    };

    // 2. Intercept XMLHttpRequest (used by axios on HoYoLAB)
    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (
      method: string,
      url: string | URL,
      ...rest: unknown[]
    ) {
      (this as XMLHttpRequest & { _ghUrl?: string })._ghUrl = String(url);
      return origOpen.apply(this, [method, url, ...(rest as [boolean, string?, string?])]);
    };

    XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
      const xhr = this as XMLHttpRequest & { _ghUrl?: string };
      const url = xhr._ghUrl ?? '';
      if (url.includes('/game_record/genshin/api/')) {
        const bodyStr = typeof body === 'string' ? body : undefined;
        xhr.addEventListener('load', () => {
          try {
            if (xhr.responseType === '' || xhr.responseType === 'text') {
              const json = JSON.parse(xhr.responseText);
              handleApiPayload(url, json, bodyStr);
            } else if (xhr.responseType === 'json' && xhr.response) {
              handleApiPayload(url, xhr.response, bodyStr);
            }
          } catch {
            // Ignore parse errors
          }
        });
      }
      return origSend.apply(this, [body]);
    };
  },
});
