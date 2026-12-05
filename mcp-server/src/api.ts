// Odjemalec za Zalivaj API: prijava z agentovim računom, žeton v pomnilniku, ponovna prijava ob 401.
export class ApiError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Manjka okoljska spremenljivka ${name}`);
  return value;
}

export class ZalivajApi {
  private token: string | null = null;

  constructor(private baseUrl = requiredEnv('ZALIVAJ_API_URL').replace(/\/$/, '')) {}

  private async login(): Promise<void> {
    const res = await fetch(`${this.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: requiredEnv('ZALIVAJ_AGENT_EMAIL'), password: requiredEnv('ZALIVAJ_AGENT_PASSWORD') }),
    });
    const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
    if (!res.ok || !data.token) throw new ApiError(res.status, data.error ?? 'Prijava agenta ni uspela');
    this.token = data.token;
  }

  async request<T>(method: string, path: string, opts: { query?: Record<string, string | undefined>; body?: unknown } = {}): Promise<T> {
    const url = new URL(`${this.baseUrl}/api${path}`);
    for (const [k, v] of Object.entries(opts.query ?? {})) if (v) url.searchParams.set(k, v);

    for (let attempt = 0; attempt < 2; attempt++) {
      if (!this.token) await this.login();
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${this.token}`, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
        body: opts.body ? JSON.stringify(opts.body) : undefined,
      });
      if (res.status === 401 && attempt === 0) {
        this.token = null; // žeton je potekel, prijava ob naslednjem poskusu
        continue;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) throw new ApiError(res.status, data.error ?? `Napaka ${res.status}`, data.fields);
      return data as T;
    }
    throw new ApiError(401, 'Agent ni prijavljen');
  }
}