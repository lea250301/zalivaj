import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { ApiError, ZalivajApi } from './api.js';

// Sheme argumentov (izvožene, da jih lahko testiramo).
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum mora biti v obliki YYYY-MM-DD').refine((s) => !Number.isNaN(Date.parse(s)), 'Neveljaven datum');
export const idSchema = z.string().uuid('ID mora biti UUID');

export const listOpenRequestsShape = {
  location: z.string().trim().max(150).optional().describe('Del imena lokacije (brez razlikovanja velikih/malih črk)'),
  from: dateSchema.optional().describe('Začetek obdobja, YYYY-MM-DD'),
  to: dateSchema.optional().describe('Konec obdobja, YYYY-MM-DD'),
};
export const createPlantShape = {
  name: z.string().trim().min(1).max(100).describe('Ime rastline, npr. "Monstera"'),
  species: z.string().trim().max(100).optional().describe('Vrsta, npr. "Monstera deliciosa"'),
  wateringEveryDays: z.number().int().min(1).describe('Na koliko dni se zalije'),
  waterAmountMl: z.number().int().min(1).optional().describe('Količina vode v ml'),
  light: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().describe('Svetloba'),
  notes: z.string().trim().max(500).optional(),
};
export const createRequestShape = {
  startDate: dateSchema.describe('Začetek varstva, YYYY-MM-DD (ne v preteklosti)'),
  endDate: dateSchema.describe('Konec varstva, YYYY-MM-DD (ne pred začetkom)'),
  location: z.string().trim().min(1).max(150),
  note: z.string().trim().max(500).optional(),
  plantIds: z.array(idSchema).min(1).describe('ID-ji lastnih rastlin (iz list_my_plants)'),
};
export const cancelRequestShape = { requestId: idSchema.describe('ID prošnje, ki jo želiš preklicati') };

// Vrne sporočilo napake ali null, če je obdobje veljavno.
export function dateRangeError(start?: string, end?: string): string | null {
  return start && end && end < start ? 'Končni datum ne sme biti pred začetnim' : null;
}

type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };
const ok = (data: unknown): ToolResult => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (message: string): ToolResult => ({ content: [{ type: 'text', text: message }], isError: true });

async function run(fn: () => Promise<unknown>): Promise<ToolResult> {
  try {
    return ok(await fn());
  } catch (err) {
    if (err instanceof ApiError) {
      const fields = err.fields ? ` (${Object.entries(err.fields).map(([k, v]) => `${k}: ${v}`).join('; ')})` : '';
      return fail(`API napaka ${err.status}: ${err.message}${fields}`);
    }
    return fail(err instanceof Error ? err.message : 'Neznana napaka');
  }
}

export function registerTools(server: McpServer, api: ZalivajApi): void {
  server.registerTool(
    'list_my_plants',
    { title: 'Moje rastline', description: 'Vrne rastline agentovega računa (id, ime, pogostost zalivanja). Samo branje.' },
    () => run(() => api.request('GET', '/plants')),
  );

  server.registerTool(
    'list_open_requests',
    { title: 'Odprte prošnje', description: 'Vrne odprte prošnje drugih uporabnikov, neobvezno filtrirane po lokaciji in obdobju. Samo branje.', inputSchema: listOpenRequestsShape },
    ({ location, from, to }) => {
      const error = dateRangeError(from, to);
      if (error) return Promise.resolve(fail(error));
      return run(() => api.request('GET', '/requests/open', { query: { location, from, to } }));
    },
  );

  server.registerTool(
    'create_plant',
    { title: 'Nova rastlina', description: 'Doda rastlino agentovemu računu. Spremeni podatke.', inputSchema: createPlantShape },
    (args) => run(() => api.request('POST', '/plants', { body: args })),
  );

  server.registerTool(
    'create_request',
    { title: 'Nova prošnja', description: 'Ustvari prošnjo za varstvo izbranih rastlin (status OPEN). Spremeni podatke.', inputSchema: createRequestShape },
    (args) => {
      const error = dateRangeError(args.startDate, args.endDate);
      if (error) return Promise.resolve(fail(error));
      return run(() => api.request('POST', '/requests', { body: args }));
    },
  );

  server.registerTool(
    'cancel_request',
    {
      title: 'Preklic prošnje',
      description: 'Prekliče lastno prošnjo (OPEN ali ACTIVE, pred začetnim datumom). Čakajoče prijave se zavrnejo, urnik zalivanja se izbriše. Nepovratno.',
      inputSchema: cancelRequestShape,
    },
    ({ requestId }) => run(() => api.request('PATCH', `/requests/${requestId}/cancel`)),
  );
}