import { describe, expect, it } from 'vitest';
import { parseCsv } from './csv';

describe('parseCsv', () => {
  it('separa campos y respeta comas dentro de comillas', () => {
    expect(parseCsv('a,b,c\n1,"2,5","3,00 €"')).toEqual([
      ['a', 'b', 'c'],
      ['1', '2,5', '3,00 €'],
    ]);
  });

  it('mantiene campos vacíos al final', () => {
    expect(parseCsv('1999,"139,5","18,7%",,,')).toEqual([['1999', '139,5', '18,7%', '', '', '']]);
  });

  it('acepta \\r\\n, comillas escapadas e ignora líneas vacías', () => {
    expect(parseCsv('a,"di ""hola"""\r\n\r\nb,c\r\n')).toEqual([
      ['a', 'di "hola"'],
      ['b', 'c'],
    ]);
  });
});
