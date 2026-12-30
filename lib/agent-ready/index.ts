/**
 * agent-ready — one module, four surfaces, no dependencies.
 *
 *   1. /.well-known/starlight.json   starlight.discovery.v1 manifest
 *   2. /llms.txt                     short honest index
 *   3. Accept: text/markdown         every page, as markdown
 *   4. /api/mcp                      read-only MCP over streamable HTTP
 *
 * Deliberately a single file: a Next project imports it once, there are no
 * relative imports to resolve, and the same file runs under plain node for
 * tests. Type it, do not split it.
 */

export const SCHEMA = 'starlight.discovery.v1';
export const PROTOCOL_VERSION = '2025-06-18';
export const SERVER_INFO = { name: 'starlight-agent-ready', version: '1.0.0' };

export type Offer = {
  id: string;
  name: string;
  state?: string;
  priceBand?: string;
  url?: string;
  note?: string | null;
};

export type Page = { title: string; url: string; note?: string };

export type ToolDef = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
};

export type SiteConfig = {
  id?: string;
  name: string;
  canonical: string;
  summary: string;
  summarySource?: string;
  contact?: string | null;
  contactSource?: string;
  audience?: string | null;
  status?: string;
  lastVerified?: string;
  integrity?: string;
  inference?: { model: string; hosted: boolean; scope: string[]; note: string };
  offers?: Offer[];
  pages?: Page[];
  surfaces?: Record<string, string>;
  disclosures?: string[];
  agentLimits?: string;
  tools?: Array<string | ToolDef>;
  _generated?: Record<string, unknown>;
};

export type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
};

export type Manifest = {
  schema: string;
  name: string;
  canonical: string;
  summary: string;
  lastVerified: string;
  status: string;
  integrity: string;
  inference: { model: string; hosted: boolean; scope: string[]; note: string };
  mcp: { endpoint: string; transport: string; protocol: string; tools: Tool[]; readOnly: boolean };
  offers: Array<Required<Pick<Offer, 'id' | 'name'>> & { state: string; priceBand: string; url: string; note: string | null }>;
  api: { llms: string; aiPlugin?: string; health?: string; sitemap: string };
  surfaces: Record<string, string>;
  disclosures: string[];
  contact: string | null;
  [key: string]: unknown;
};

/* ------------------------------------------------------------------ shared */

const baseOf = (config: SiteConfig): string => config.canonical.replace(/\/$/, '');

const absolute = (base: string, url: string): string =>
  url.startsWith('http') ? url : `${base}${url.startsWith('/') ? '' : '/'}${url}`;

/**
 * Build the same-origin URL for a markdown request from catch-all slug segments.
 * Returns null for any traversal or protocol-relative attempt, so a caller must
 * never fetch. Constructed strictly from the request origin with encoded segments.
 */
export function resolveAgentTarget(origin: string, slug: string[] | undefined, search = ''): URL | null {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return null;
  }
  const segments = slug ?? [];
  for (const segment of segments) {
    if (
      typeof segment !== 'string' ||
      !segment ||
      segment === '.' ||
      segment === '..' ||
      /[\/\\\u0000-\u001f]/.test(segment)
    ) {
      return null;
    }
  }
  const target = new URL(base.origin);
  target.pathname = '/' + segments.map((segment) => encodeURIComponent(segment)).join('/');
  target.search = search;
  return target.origin === base.origin ? target : null;
}

/* --------------------------------------------------------------- discovery */

const REQUIRED: Array<keyof SiteConfig> = ['name', 'canonical', 'summary'];

export function validateConfig(config: SiteConfig): SiteConfig {
  const missing = REQUIRED.filter((k) => !config?.[k]);
  if (missing.length) throw new Error(`agent-ready: config missing required field(s): ${missing.join(', ')}`);
  if (!/^https:\/\//.test(config.canonical)) throw new Error('agent-ready: canonical must be an absolute https URL');
  if (config.summary.length < 40)
    throw new Error('agent-ready: summary must be at least 40 characters, it is the one sentence an agent quotes');
  if (config.contact && !String(config.contact).includes('@'))
    throw new Error('agent-ready: contact must be an email address or null');
  return config;
}

export function defaultTools(): Tool[] {
  return [
    {
      name: 'get_site_info',
      description: 'Return what this site is, who it is for, and its current state.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
    },
    {
      name: 'list_offers',
      description: 'List every offer on this site with its state (live, waitlist, gated) and price band.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
    },
    {
      name: 'get_agent_manifest',
      description: 'Return the full starlight.discovery.v1 manifest for this site.',
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
    },
    {
      name: 'get_waitlist_form',
      description: "Return the fields, endpoint and questions required to join this site's waitlist. Does not submit anything.",
      inputSchema: { type: 'object', properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
    },
  ];
}

export function buildManifest(config: SiteConfig, extras: Record<string, unknown> = {}): Manifest {
  const c = validateConfig(config);
  const base = baseOf(c);

  return {
    schema: SCHEMA,
    name: c.name,
    canonical: base,
    summary: c.summary,
    lastVerified: c.lastVerified || new Date().toISOString().slice(0, 10),
    status: c.status || 'live',
    integrity: c.integrity || 'unsigned',

    // What runs a model, and where. A site that cannot state this is inheriting
    // its claims rather than making them.
    inference: c.inference || {
      model: 'none',
      hosted: false,
      scope: [],
      note: 'No model runs on this surface.',
    },

    // Read-only MCP: these tools answer questions about the site. Anything that
    // writes stays a human-facing form, so demand capture keeps one schema
    // across the estate (AGENTS.md §5c).
    mcp: {
      endpoint: `${base}/api/mcp`,
      transport: 'streamable-http',
      protocol: PROTOCOL_VERSION,
      tools: (c.tools || defaultTools()).map((t) => (typeof t === 'string' ? { name: t } : t)) as Tool[],
      readOnly: true,
    },

    offers: (c.offers || []).map((o) => ({
      id: o.id,
      name: o.name,
      state: o.state || 'waitlist',
      priceBand: o.priceBand || 'unpriced',
      url: o.url ? absolute(base, o.url) : `${base}/#waitlist`,
      note: o.note || null,
    })),

    api: {
      llms: `${base}/llms.txt`,
      sitemap: `${base}/sitemap.xml`,
    },

    surfaces: c.surfaces || {},

    disclosures: [
      'This manifest is generated from site config and is unsigned. Treat every field as a claim the site is making about itself.',
      'MCP tools on this endpoint are read-only and process one request at a time without storing the input.',
      ...(c.contact ? [] : ['This site publishes no contact address. Do not address a message to an address inferred from the domain.']),
      ...(c.disclosures || []),
    ],

    contact: c.contact || null,
    ...extras,
  };
}

/* ---------------------------------------------------------------- llms.txt */

export function buildLlmsTxt(config: SiteConfig): string {
  const c = validateConfig(config);
  const base = baseOf(c);
  const L: string[] = [];

  L.push(`# ${c.name}`, '', `> ${c.summary}`, '');
  if (c.audience) L.push(`Audience: ${c.audience}`, '');

  if (c.offers?.length) {
    L.push('## Offers', '');
    for (const o of c.offers) {
      const state = o.state || 'waitlist';
      const url = o.url ? absolute(base, o.url) : `${base}/#waitlist`;
      const price = o.priceBand && o.priceBand !== 'unpriced' ? `, ${o.priceBand}` : '';
      L.push(`- [${o.name}](${url}) — ${state}${price}${o.note ? `: ${o.note}` : ''}`);
    }
    L.push('');
  }

  if (c.pages?.length) {
    L.push('## Pages', '');
    for (const p of c.pages) L.push(`- [${p.title}](${absolute(base, p.url)}): ${p.note || p.title}`);
    L.push('');
  }

  L.push(
    '## For agents',
    '',
    `- Manifest: ${base}/.well-known/starlight.json (schema ${SCHEMA})`,
    `- MCP endpoint: ${base}/api/mcp (streamable HTTP, read-only tools)`,
    `- Markdown: any page on this site returns markdown when requested with \`Accept: text/markdown\``,
    `- Sitemap: ${base}/sitemap.xml`,
    '',
    '## Limits',
    '',
    c.agentLimits ||
      'This site publishes no prices it has not measured and sells nothing that is not live. Offers marked waitlist have no checkout.',
    '',
    '## Contact',
    '',
    c.contact || 'No contact address is published. Do not infer one from the domain.',
    '',
    `Last verified: ${c.lastVerified || new Date().toISOString().slice(0, 10)}`,
    '',
  );

  return L.join('\n');
}

/* ------------------------------------------------------------ to markdown */

const BLOCK =
  /<\/?(div|section|article|main|header|footer|aside|nav|figure|figcaption|li|ul|ol|table|tr|td|th|blockquote|pre|form|fieldset|label|button|p|h[1-6]|br|hr)[^>]*>/gi;

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_: string, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_: string, d: string) => String.fromCodePoint(Number(d)));
}

export function htmlToMarkdown(html: string, opts: { title?: string | null; url?: string | null } = {}): string {
  if (!html) return '';
  const { title = null, url = null } = opts;

  let s = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|iframe|template|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|noscript|svg|iframe|meta|link)[^>]*\/?>/gi, '');

  // Preserve multiline code blocks as fenced markdown before tag stripping.
  const codeBlocks: string[] = [];
  s = s.replace(
    /<pre[^>]*>\s*(?:<code[^>]*>)?([\s\S]*?)(?:<\/code>)?\s*<\/pre>/gi,
    (_: string, inner: string) => {
      const text = decodeEntities(inner.replace(/<[^>]+>/g, '')).replace(/^\n+|\n+$/g, '');
      codeBlocks.push(text);
      return `\n\nSTARLIGHTCODEBLOCK${codeBlocks.length - 1}TOKEN\n\n`;
    },
  );

  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_: string, lvl: string, inner: string) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!text) return '\n';
    const level = Math.min(6, Number(lvl) + (title ? 1 : 0));
    return `\n\n${'#'.repeat(level)} ${text}\n\n`;
  });

  // Convert images before anchors so an image nested inside a link keeps its
  // destination (`[![alt](src)](href)`).
  s = s.replace(/<img\b[^>]*>/gi, (tag: string) => {
    const alt = decodeEntities((tag.match(/\balt=["']([^"']*)["']/i) || [])[1] || '');
    const rawSrc =
      (tag.match(/\bsrc=["']([^"']+)["']/i) || [])[1] ||
      (tag.match(/\bdata-src=["']([^"']+)["']/i) || [])[1] ||
      '';
    if (!rawSrc || /^data:/i.test(rawSrc)) return alt;
    let resolved = decodeEntities(rawSrc);
    if (url) {
      try {
        resolved = new URL(resolved, url).toString();
      } catch {
        /* keep the original attribute when it cannot be resolved */
      }
    }
    return `![${alt}](${resolved})`;
  });

  s = s.replace(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_: string, href: string, inner: string) => {
    const text = decodeEntities(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!text) return '';
    if (/^(javascript:|#)/i.test(href)) return text;
    let resolved = href;
    if (url) {
      try {
        resolved = new URL(href, url).toString();
      } catch {
        resolved = href;
      }
    }
    return `[${text}](${resolved})`;
  });

  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_: string, inner: string) => `\n- ${inner.replace(/\s+/g, ' ').trim()}`);
  s = s.replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**');
  s = s.replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*');
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  s = s.replace(BLOCK, '\n\n');
  s = s.replace(/<[^>]+>/g, ' ');

  s = decodeEntities(s)
    .replace(/[ \t\u00a0]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  s = s.replace(/STARLIGHTCODEBLOCK(\d+)TOKEN/g, (_: string, index: string) => {
    const code = codeBlocks[Number(index)] ?? '';
    const fence = code.includes('```') ? '~~~' : '```';
    return `${fence}\n${code}\n${fence}`;
  });

  const header = [title ? `# ${title}` : '', url ? `Source: ${url}` : ''].filter(Boolean).join('\n\n');
  const body =
    s.length < 40
      ? `${header}\n\n_This page has no server-rendered text. Its content requires JavaScript; request ${url || 'the site'} as HTML with a browser._`
      : `${header}\n\n${s}`;

  return `${body.trim()}\n`;
}

/* --------------------------------------------------------------------- mcp */

export type ToolResult = { content: Array<{ type: 'text'; text: string }> };

const asText = (v: unknown): ToolResult => ({
  content: [{ type: 'text', text: typeof v === 'string' ? v : JSON.stringify(v, null, 2) }],
});

type RpcRequest = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, any> };
type RpcResponse = Record<string, unknown>;
type Handler = (args: Record<string, unknown>) => ToolResult;

export function toolHandlers(config: SiteConfig): Record<string, Handler> {
  const c = config;
  const base = baseOf(c);
  return {
    get_site_info: () =>
      asText({
        name: c.name,
        canonical: base,
        summary: c.summary,
        audience: c.audience || null,
        status: c.status || 'live',
        contact: c.contact || null,
      }),
    list_offers: () =>
      asText(
        (c.offers || []).map((o) => ({
          id: o.id,
          name: o.name,
          state: o.state || 'waitlist',
          priceBand: o.priceBand || 'unpriced',
          url: o.url ? absolute(base, o.url) : `${base}/#waitlist`,
        })),
      ),
    get_agent_manifest: () => asText(buildManifest(c)),
    get_waitlist_form: () =>
      asText({
        submit: 'human_only',
        url: `${base}/#waitlist`,
        reason:
          'This site does not accept a signup through MCP. A person submits the form so consent and the estate-wide demand schema stay intact.',
        fields: [
          { name: 'email', type: 'email', required: true },
          { name: 'who', type: 'text', required: false, question: 'Who are you building for?' },
          { name: 'goal', type: 'text', required: false, question: 'What are you trying to do?' },
          {
            name: 'priceBand',
            type: 'select',
            required: false,
            question: 'What would you expect this to cost?',
            options: ['under 25', '25 to 99', '100 to 499', '500 or more', 'not sure'],
          },
        ],
        afterSubmit:
          'A confirmation with the gift arrives within 60 seconds. The founding window closes at launch and does not reopen.',
      }),
  };
}

export function handleJsonRpc(
  config: SiteConfig,
  body: RpcRequest | RpcRequest[],
  opts: { headers?: Record<string, string> } = {},
): RpcResponse[] {
  const handlers = toolHandlers(config);
  const manifest = buildManifest(config);
  const toolNames = manifest.mcp.tools.map((t) => t.name);
  const headers = opts.headers || {};

  const respond = (result: unknown, id: RpcRequest['id']): RpcResponse => ({ jsonrpc: '2.0', id: id ?? null, result });
  const fail = (code: number, message: string, id: RpcRequest['id']): RpcResponse => ({
    jsonrpc: '2.0',
    id: id ?? null,
    error: { code, message },
  });

  const messages = Array.isArray(body) ? body : [body];
  const out = messages.map((msg) => {
    const { id, method, params } = msg || {};
    if (!method) return fail(-32600, 'Invalid Request', id);

    switch (method) {
      case 'initialize':
        return respond(
          {
            protocolVersion: headers['mcp-protocol-version'] || PROTOCOL_VERSION,
            capabilities: { tools: { listChanged: false }, resources: {}, prompts: {} },
            serverInfo: { ...SERVER_INFO, name: `${SERVER_INFO.name}:${config.name}` },
            instructions: config.summary,
          },
          id,
        );
      case 'notifications/initialized':
        return null as unknown as RpcResponse;
      case 'ping':
        return respond({}, id);
      case 'tools/list':
        return respond({ tools: manifest.mcp.tools }, id);
      case 'tools/call': {
        const name = params?.name as string | undefined;
        if (!name) return fail(-32602, 'Missing tool name', id);
        if (!toolNames.includes(name)) return fail(-32602, `Unknown tool: ${name}. Available: ${toolNames.join(', ')}`, id);
        try {
          const result = handlers[name](params?.arguments || {});
          return respond({ ...result, isError: false }, id);
        } catch (err) {
          return respond({ ...asText(`Tool failed: ${(err as Error).message}`), isError: true }, id);
        }
      }
      case 'resources/list':
        return respond({ resources: [] }, id);
      case 'prompts/list':
        return respond({ prompts: [] }, id);
      default:
        return fail(-32601, `Method not found: ${method}`, id);
    }
  });

  return out.filter(Boolean) as RpcResponse[];
}

/** GET /api/mcp — a catalog any probe or human can read without the protocol. */
export function catalogResponse(config: SiteConfig): Record<string, unknown> {
  const manifest = buildManifest(config);
  const base = baseOf(config);
  return {
    endpoint: `${base}/api/mcp`,
    transport: 'streamable-http',
    protocol: PROTOCOL_VERSION,
    readOnly: true,
    serverInfo: { ...SERVER_INFO, name: `${SERVER_INFO.name}:${config.name}` },
    tools: manifest.mcp.tools,
    manifest: `${base}/.well-known/starlight.json`,
    usage:
      'POST JSON-RPC 2.0. Methods: initialize, tools/list, tools/call, ping. Set Accept: application/json, text/event-stream.',
  };
}
