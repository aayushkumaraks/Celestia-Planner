export default defineContentScript({
  matches: ['https://*.hoyolab.com/*'],
  world: 'MAIN',
  runAt: 'document_start',
  main() {
    const POST_SOURCE = 'GENSHIN_HELPER_INTERCEPT';
    const REQUEST_SOURCE = 'GENSHIN_HELPER_REQUEST';
    const DEFAULT_DETAIL_URL =
      'https://sg-act-public-api.hoyolab.com/event/game_record/genshin/api/character/detail';

    let lastRoleId: string | undefined;
    let lastServer: string | undefined;
    let detailEndpointUrl: string | undefined;
    const capturedRpcHeaders: Record<string, string> = {
      'x-rpc-language': 'en-us',
      'x-rpc-client_type': '5',
      'x-rpc-platform': '4',
      'x-rpc-env': 'default',
    };

    function captureHeaders(headers?: HeadersInit) {
      if (!headers) return;
      const recordHeader = (k: string, v: string) => {
        const lower = k.toLowerCase();
        if (lower.startsWith('x-rpc-') && v) {
          capturedRpcHeaders[lower] = v;
        }
      };
      if (headers instanceof Headers) {
        headers.forEach((v, k) => recordHeader(k, v));
      } else if (Array.isArray(headers)) {
        for (const [k, v] of headers) recordHeader(k, v);
      } else {
        for (const [k, v] of Object.entries(headers)) {
          if (typeof v === 'string') recordHeader(k, v);
        }
      }
    }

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
      if (meta.role_id) lastRoleId = meta.role_id;
      if (meta.server) lastServer = meta.server;
      return meta;
    }

    function handleApiPayload(url: string, json: unknown, requestBody?: string) {
      if (!json || typeof json !== 'object') return;
      const record = json as { retcode?: number; data?: Record<string, unknown> };
      if (record.retcode !== 0 || !record.data) return;

      const meta = extractMeta(url, requestBody);

      if (url.includes('/game_record/genshin/api/character/detail')) {
        try {
          detailEndpointUrl = new URL(url, window.location.origin).toString();
        } catch {
          // Keep default
        }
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
        if (!detailEndpointUrl && url.includes('/character/list')) {
          try {
            detailEndpointUrl = new URL(
              url.replace('/character/list', '/character/detail'),
              window.location.origin,
            ).toString();
          } catch {
            // Keep default
          }
        }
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
          if (role.game_role_id && !lastRoleId) lastRoleId = String(role.game_role_id);
          if (role.region && !lastServer) lastServer = String(role.region);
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
      const req = args[0];
      const init = args[1];
      const url = typeof req === 'string' ? req : req instanceof Request ? req.url : '';
      if (url.includes('/game_record/genshin/api/')) {
        if (req instanceof Request) captureHeaders(req.headers);
        if (init?.headers) captureHeaders(init.headers);
      }

      const response = await origFetch.apply(this, args);
      try {
        if (url.includes('/game_record/genshin/api/')) {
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
    const origSetHeader = XMLHttpRequest.prototype.setRequestHeader;

    XMLHttpRequest.prototype.open = function (
      method: string,
      url: string | URL,
      ...rest: unknown[]
    ) {
      (this as XMLHttpRequest & { _ghUrl?: string })._ghUrl = String(url);
      return origOpen.apply(this, [method, url, ...(rest as [boolean, string?, string?])]);
    };

    XMLHttpRequest.prototype.setRequestHeader = function (name: string, value: string) {
      const xhr = this as XMLHttpRequest & { _ghUrl?: string };
      if ((xhr._ghUrl ?? '').includes('/game_record/genshin/api/')) {
        const lower = name.toLowerCase();
        if (lower.startsWith('x-rpc-') && value) {
          capturedRpcHeaders[lower] = value;
        }
      }
      return origSetHeader.apply(this, [name, value]);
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

    // 3. Handle user-triggered batch detail requests from ISOLATED content script
    window.addEventListener('message', async (event) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data as {
        source?: string;
        kind?: string;
        requestId?: string;
        characterIds?: number[];
        roleId?: string;
        server?: string;
      };
      if (!msg || msg.source !== REQUEST_SOURCE || msg.kind !== 'fetch_character_details') {
        return;
      }

      const requestId = msg.requestId ?? '';
      const characterIds = Array.isArray(msg.characterIds) ? msg.characterIds : [];
      const roleId = msg.roleId || lastRoleId;
      const server = msg.server || lastServer;

      if (!roleId || !server || characterIds.length === 0) {
        window.postMessage(
          {
            source: POST_SOURCE,
            kind: 'fetch_character_details_done',
            requestId,
            ok: false,
            error: 'Missing role_id or server metadata',
          },
          window.location.origin,
        );
        return;
      }

      const endpoint = detailEndpointUrl || DEFAULT_DETAIL_URL;
      const bodyStr = JSON.stringify({
        role_id: String(roleId),
        server: String(server),
        character_ids: characterIds,
      });

      try {
        const res = await origFetch(endpoint, {
          method: 'POST',
          credentials: 'include',
          headers: {
            accept: 'application/json, text/plain, */*',
            'content-type': 'application/json',
            ...capturedRpcHeaders,
          },
          body: bodyStr,
        });
        const json = (await res.json()) as {
          retcode?: number;
          message?: string;
          data?: { list?: unknown[] };
        };
        if (json.retcode === 0) {
          handleApiPayload(endpoint, json, bodyStr);
          window.postMessage(
            {
              source: POST_SOURCE,
              kind: 'fetch_character_details_done',
              requestId,
              ok: true,
              count: Array.isArray(json.data?.list) ? json.data.list.length : 0,
            },
            window.location.origin,
          );
        } else {
          window.postMessage(
            {
              source: POST_SOURCE,
              kind: 'fetch_character_details_done',
              requestId,
              ok: false,
              error: json.message || `retcode ${json.retcode}`,
            },
            window.location.origin,
          );
        }
      } catch (err) {
        window.postMessage(
          {
            source: POST_SOURCE,
            kind: 'fetch_character_details_done',
            requestId,
            ok: false,
            error: err instanceof Error ? err.message : String(err),
          },
          window.location.origin,
        );
      }
    });
  },
});
