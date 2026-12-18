// O Supabase (PostgREST) devolve no máximo 1000 linhas por consulta. Listas que podem passar
// disso (produtos, variações) são lidas em páginas até acabar.
export const PAGE_SIZE = 1000;

type PageResult<T> = { data: T[] | null; error: { message: string } | null };

/**
 * Lê todas as páginas de uma consulta. `page(from, to)` deve montar a consulta do zero a cada
 * chamada e terminar em `.range(from, to)`; ordene por uma coluna única (ex.: `.order("id")`)
 * para as páginas não repetirem nem pularem linhas.
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<PageResult<T>>,
  size = PAGE_SIZE,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const out: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) return { data: out, error };
    const rows = data ?? [];
    out.push(...rows);
    if (rows.length < size) return { data: out, error: null };
  }
}

/** Divide uma lista em pedaços (para filtros `in` sem estourar o tamanho do endereço). */
export function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
