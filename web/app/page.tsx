import { CodeBlock } from "./components/CodeBlock";

const QUICKSTART = `# Install
npm install -g @basely-cli/cli

# Connect
basely auth setup --url https://api.basely.cc --key <your-key>

# Create a database (under a second)
basely projects create myapp

# Run a migration
basely migration push myapp --name 001_init --file schema.sql

# Generate TypeScript types
basely gen types myapp --out src/db.ts`;

const MCP_CONFIG = `// claude_desktop_config.json
{
  "mcpServers": {
    "basely": {
      "command": "npx",
      "args": ["-y", "@basely-cli/cli", "mcp"],
      "env": {
        "BASELY_API_URL": "https://api.basely.cc",
        "BASELY_API_KEY": "bly_..."
      }
    }
  }
}`;

const AGENT_PROMPT = `# Tell Claude:
"Create a Postgres project called myapp, run this migration:
  CREATE TABLE users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL);
then generate TypeScript types."

# Claude calls in sequence — no human steps:
create_project  → DB ready, connection string returned
apply_migration → schema applied
gen_types       → TypeScript interfaces written to src/db.ts`;

const methodColor: Record<string, string> = {
  GET: "text-blue-400",
  POST: "text-green-400",
  DELETE: "text-red-400",
};

const API_ROUTES = [
  { method: "POST",   path: "/auth/signup",               desc: "Create account → JWT" },
  { method: "POST",   path: "/auth/login",                desc: "Login → JWT" },
  { method: "POST",   path: "/auth/keys",                 desc: "Generate API key" },
  { method: "POST",   path: "/projects",                  desc: "Provision database → connection string" },
  { method: "GET",    path: "/projects",                  desc: "List your projects" },
  { method: "POST",   path: "/projects/:id/query",        desc: "Execute SQL" },
  { method: "GET",    path: "/projects/:id/schema",       desc: "Introspect tables + columns" },
  { method: "POST",   path: "/projects/:id/migrations",   desc: "Apply named migration" },
  { method: "DELETE", path: "/projects/:id",              desc: "Drop project + schema" },
];

const COMPARISON = [
  { label: "Monthly baseline (production-ready)", supabase: "$110–120/mo", basely: "$15/mo", win: true },
  { label: "Auth at 500k MAUs", supabase: "+$1,300/mo", basely: "Bring your own (free)", win: true },
  { label: "Egress fees", supabase: "$0.09/GB after 250 GB", basely: "None", win: true },
  { label: "Surprise bills", supabase: "Common (compute + egress)", basely: "Flat rate, no surprises", win: true },
  { label: "Anon key / public API", supabase: "Yes — CVE affects 10% of apps", basely: "No anon key, ever", win: true },
  { label: "Connection string ownership", supabase: "Abstracted behind SDK", basely: "Standard Postgres URI, yours", win: true },
  { label: "Provisioning time", supabase: "30–60 seconds", basely: "Under 1 second", win: true },
  { label: "MCP / AI agent tools", supabase: "Bolted on", basely: "Primary interface", win: true },
  { label: "Auth, storage, realtime", supabase: "Included", basely: "Bring your own", win: false },
];

const PLANS = [
  {
    name: "Hobby",
    price: "$0",
    period: "forever",
    features: ["1 project", "Never pauses", "Daily backups", "Community support"],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Indie",
    price: "$5",
    period: "/ month",
    features: ["3 projects", "Never pauses", "Daily backups", "Email support — 24h response"],
    cta: "Get started",
    highlight: true,
  },
  {
    name: "Builder",
    price: "$15",
    period: "/ month",
    features: ["10 projects", "Never pauses", "Daily backups", "Priority support — same day"],
    cta: "Get started",
    highlight: false,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#ededed]">

      {/* Nav */}
      <nav className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="text-white font-semibold text-lg tracking-tight">basely</span>
          <div className="flex items-center gap-6 text-sm text-white/60">
            <a href="/docs" className="hover:text-white transition-colors">Docs</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="https://github.com/dbforge-dev/dbforge" target="_blank" rel="noopener" className="hover:text-white transition-colors">GitHub</a>
            <a href="/login" className="hover:text-white transition-colors">Log in</a>
            <a href="/signup" className="bg-white text-black px-4 py-1.5 rounded-md font-medium hover:bg-white/90 transition-colors">
              Get started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-block bg-orange-400/10 border border-orange-400/20 text-orange-400 text-xs px-3 py-1 rounded-full mb-6 font-mono">
          Supabase billing you $110/mo for Postgres you could have for $15?
        </div>
        <h1 className="text-5xl font-bold text-white leading-tight mb-6">
          Just the Postgres.<br />
          <span className="text-white/40">No MAU fees. No egress. No anon key.</span>
        </h1>
        <p className="text-white/50 text-lg mb-4 max-w-2xl mx-auto leading-relaxed">
          Basely provisions isolated Postgres databases in under a second.
          Bring your own auth (Clerk, Better Auth, whatever). Pay a flat rate that doesn&apos;t scale with your users.
        </p>
        <p className="text-white/30 text-sm mb-10 font-mono">
          Standard Postgres connection string. No SDK lock-in. Works with Prisma, Drizzle, or raw <code className="text-white/50">pg</code>.
        </p>
        <div className="flex items-center justify-center gap-4">
          <a href="/signup" className="bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition-colors">
            Get started free →
          </a>
          <a href="#compare" className="border border-white/20 text-white/60 px-6 py-3 rounded-lg font-medium hover:border-white/40 hover:text-white transition-colors">
            Compare to Supabase
          </a>
        </div>
      </section>

      {/* Security callout */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="text-white text-sm font-semibold mb-2">No anon key</div>
            <p className="text-white/40 text-sm leading-relaxed">
              A May 2025 CVE found 10% of Supabase apps had tables fully readable via the public anon key. Basely has no anon key — your schema is only accessible via your scoped connection string.
            </p>
          </div>
          <div>
            <div className="text-white text-sm font-semibold mb-2">No shared superuser</div>
            <p className="text-white/40 text-sm leading-relaxed">
              Supabase&apos;s SQL editor runs as the Postgres superuser, silently bypassing RLS. Every Basely project is an isolated schema + scoped role. Nothing else has access.
            </p>
          </div>
          <div>
            <div className="text-white text-sm font-semibold mb-2">Predictable cost</div>
            <p className="text-white/40 text-sm leading-relaxed">
              Supabase&apos;s real production baseline is $110–120/mo after compute upgrades. Add $1,300/mo for auth at 500k users. Basely: $15/mo flat. No compute tiers, no egress, no MAU meter.
            </p>
          </div>
        </div>
      </section>

      {/* Comparison table */}
      <section id="compare" className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">Basely vs Supabase</h2>
        <p className="text-white/40 text-sm mb-8">For teams who need Postgres, not a full BaaS.</p>
        <div className="rounded-xl border border-white/10 overflow-hidden">
          <div className="grid grid-cols-3 bg-white/5 px-5 py-3 text-xs text-white/30 font-medium uppercase tracking-wide">
            <div></div>
            <div className="text-center">Supabase</div>
            <div className="text-center text-white">Basely</div>
          </div>
          {COMPARISON.map((row, i) => (
            <div key={row.label} className={`grid grid-cols-3 px-5 py-4 items-center ${i < COMPARISON.length - 1 ? "border-b border-white/5" : ""}`}>
              <div className="text-white/50 text-sm">{row.label}</div>
              <div className="text-center text-white/30 text-sm">{row.supabase}</div>
              <div className={`text-center text-sm font-medium ${row.win ? "text-green-400" : "text-white/30"}`}>{row.basely}</div>
            </div>
          ))}
        </div>
        <p className="text-white/20 text-xs mt-3">* Supabase baseline: Small compute ($15) is too weak for production; Medium ($60) + Pro ($25) + egress = $110–120/mo typical. Auth at 500k MAUs based on published Supabase pricing.</p>
      </section>

      {/* Who it's for */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-white mb-8">Who switches to Basely</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="text-white font-semibold mb-2 text-sm">Teams replacing Supabase Auth</div>
            <p className="text-white/40 text-sm leading-relaxed">
              You moved to Clerk, Better Auth, or Lucia because Supabase Auth hit the MAU wall.
              Keep the Postgres — move it here. Flat rate, standard connection string, no re-architecture.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="text-white font-semibold mb-2 text-sm">Indie devs running multiple projects</div>
            <p className="text-white/40 text-sm leading-relaxed">
              Supabase free tier pauses after 7 days. Pro covers 1 project. Builder covers 10 projects at $15/mo total —
              not $25 per project.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="text-white font-semibold mb-2 text-sm">AI agents that need a database</div>
            <p className="text-white/40 text-sm leading-relaxed">
              Claude and Cursor can create a project, run migrations, execute queries, and generate TypeScript types
              in a single prompt — with no human in the loop. MCP-native from day one.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="text-white font-semibold mb-2 text-sm">Startups tired of surprise bills</div>
            <p className="text-white/40 text-sm leading-relaxed">
              Egress charges, compute tier jumps, MAU overages. Basely is $15/mo. That&apos;s the whole bill.
              No meters running in the background.
            </p>
          </div>
        </div>
      </section>

      {/* MCP / AI section */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">MCP — built for AI agents</h2>
        <p className="text-white/40 mb-8">Add to Claude Desktop or Cursor. Your agent can provision, migrate, and query without any human steps.</p>
        <div className="space-y-6">
          <CodeBlock code={MCP_CONFIG} lang="json" />
          <CodeBlock code={AGENT_PROMPT} lang="bash" />
        </div>
      </section>

      {/* CLI quickstart */}
      <section id="docs" className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-white mb-2">CLI quickstart</h2>
        <p className="text-white/40 mb-8">Works with any Postgres client — Prisma, Drizzle, raw <code className="text-white/60 font-mono text-sm">pg</code>, psql.</p>
        <CodeBlock code={QUICKSTART} lang="bash" />

        <div className="mt-12">
          <h3 className="text-white font-semibold text-lg mb-4">REST API</h3>
          <div className="rounded-xl border border-white/10 overflow-hidden">
            {API_ROUTES.map((r, i) => (
              <div key={r.path} className={`flex items-center gap-4 px-5 py-3 ${i < API_ROUTES.length - 1 ? "border-b border-white/5" : ""}`}>
                <span className={`text-xs font-mono font-bold w-14 shrink-0 ${methodColor[r.method]}`}>{r.method}</span>
                <code className="text-white/70 text-sm font-mono flex-1">{r.path}</code>
                <span className="text-white/30 text-sm hidden md:block">{r.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-white mb-2">Pricing</h2>
        <p className="text-white/40 mb-2">Flat rate. No credit card to start. No meters.</p>
        <p className="text-white/30 text-sm mb-10 font-mono">No egress fees · No MAU fees · No compute tiers · No surprise charges</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map(p => (
            <div key={p.name} className={`rounded-xl p-6 border ${p.highlight ? "bg-white text-black border-white" : "bg-white/5 border-white/10"}`}>
              <div className={`text-sm font-medium mb-1 ${p.highlight ? "text-black/50" : "text-white/40"}`}>{p.name}</div>
              <div className="flex items-baseline gap-1 mb-5">
                <span className={`text-4xl font-bold ${p.highlight ? "text-black" : "text-white"}`}>{p.price}</span>
                <span className={`text-sm ${p.highlight ? "text-black/40" : "text-white/30"}`}>{p.period}</span>
              </div>
              <ul className="space-y-2 mb-8">
                {p.features.map(f => (
                  <li key={f} className={`text-sm flex items-center gap-2 ${p.highlight ? "text-black/70" : "text-white/50"}`}>
                    <span className={p.highlight ? "text-black/40" : "text-white/30"}>✓</span> {f}
                  </li>
                ))}
              </ul>
              <a href="/signup" className={`block text-center py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                p.highlight
                  ? "bg-black text-white hover:bg-black/80"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}>{p.cta}</a>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-white/5 border border-white/10 rounded-xl px-6 py-4">
          <p className="text-white/30 text-sm text-center">
            Running Supabase in production? You&apos;re likely paying $110–120/mo before auth overages.
            {" "}<a href="/signup" className="text-white/60 underline hover:text-white transition-colors">Switch to Basely for $15/mo.</a>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-white/30 text-sm">
          <span className="font-medium">basely</span>
          <div className="flex gap-6">
            <a href="/docs" className="hover:text-white/60 transition-colors">Docs</a>
            <a href="https://github.com/dbforge-dev/dbforge" target="_blank" rel="noopener" className="hover:text-white/60 transition-colors">GitHub</a>
            <a href="mailto:hello@basely.cc" className="hover:text-white/60 transition-colors">hello@basely.cc</a>
          </div>
        </div>
      </footer>

    </main>
  );
}
