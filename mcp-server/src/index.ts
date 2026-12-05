import { readFile } from 'node:fs/promises';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ZalivajApi } from './api.js';
import { registerTools } from './tools.js';

const server = new McpServer({ name: 'zalivaj', version: '0.1.0' });

// Vir: opis podatkovnega modela iz docs/ (dist/index.js → ../../docs).
server.registerResource(
  'data-model',
  'zalivaj://data-model',
  { title: 'Podatkovni model', description: 'Entitete, polja in statusi aplikacije Zalivaj', mimeType: 'text/markdown' },
  async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: await readFile(new URL('../../docs/03-podatkovni-model.md', import.meta.url), 'utf-8') }],
  }),
);

registerTools(server, new ZalivajApi());

await server.connect(new StdioServerTransport());
console.error('Zalivaj MCP strežnik teče (stdio)'); // stdout je rezerviran za protokol