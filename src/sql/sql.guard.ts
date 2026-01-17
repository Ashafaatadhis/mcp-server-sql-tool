export type ValidateResult =
  | { ok: true; normalized: string; mode: 'select' }
  | { ok: false; reason: string };

const BANNED = [
  'insert',
  'update',
  'delete',
  'drop',
  'alter',
  'create',
  'truncate',
  'grant',
  'revoke',
  'comment',
  'vacuum',
  'analyze',
  'copy',
  'call',
  'do',
  'execute',
  'prepare',
  'deallocate',
  'set',
  'reset',
  'show',
];

export function validateSql(raw: string): ValidateResult {
  if (!raw || !raw.trim()) return { ok: false, reason: 'query kosong' };

  // Normalize basic whitespace
  const q = raw.trim().replace(/\s+/g, ' ');

  // Block multi-statement
  if (q.includes(';'))
    return { ok: false, reason: 'multi-statement tidak diizinkan (hapus ";")' };

  // Block SQL comments (sederhana, biar ga bypass)
  if (q.includes('--') || q.includes('/*') || q.includes('*/')) {
    return { ok: false, reason: 'komentar SQL tidak diizinkan untuk sekarang' };
  }

  const lower = q.toLowerCase();

  // Must start with SELECT / WITH
  if (!(lower.startsWith('select ') || lower.startsWith('with '))) {
    return {
      ok: false,
      reason: 'untuk mode latihan awal, hanya SELECT/WITH yang diizinkan',
    };
  }

  // Ban dangerous keywords anywhere (simple guard)
  for (const kw of BANNED) {
    const re = new RegExp(`\\b${kw}\\b`, 'i');
    if (re.test(lower))
      return {
        ok: false,
        reason: `keyword tidak diizinkan: ${kw.toUpperCase()}`,
      };
  }

  return { ok: true, normalized: q, mode: 'select' };
}
