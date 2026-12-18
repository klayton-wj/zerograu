import { describe, expect, test } from "vitest";
import { chunk, fetchAll } from "./fetch-all";

const table = Array.from({ length: 2345 }, (_, i) => i);
const fake = (from: number, to: number) => Promise.resolve({ data: table.slice(from, to + 1), error: null });

describe("fetchAll", () => {
  test("lê todas as páginas quando a tabela passa de 1000 linhas", async () => {
    const { data, error } = await fetchAll(fake);
    expect(error).toBeNull();
    expect(data).toEqual(table);
  });

  test("para na primeira página curta", async () => {
    const calls: number[] = [];
    await fetchAll((from, to) => { calls.push(from); return fake(from, to); }, 1000);
    expect(calls).toEqual([0, 1000, 2000]);
  });

  test("devolve o que leu e o erro quando uma página falha", async () => {
    const { data, error } = await fetchAll((from, to) =>
      Promise.resolve(from === 0 ? { data: table.slice(0, 1000), error: null } : { data: null, error: { message: "falhou" } }));
    expect(data).toHaveLength(1000);
    expect(error?.message).toBe("falhou");
  });
});

test("chunk divide em pedaços do tamanho pedido", () => {
  expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
});
