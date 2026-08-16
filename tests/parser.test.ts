import { describe, it, expect } from 'vitest';
import { INGREDIENTS } from '@/data/ingredients';
import { parseInput } from '@/domain/parsing/parser';

const parse = (input: string) => parseInput(input, INGREDIENTS);

describe('parseInput', () => {
  it('extracts a simple English list', () => {
    const r = parse('rice, salt, onions and carrots');
    const ids = r.ingredients.map((i) => i.ingredientId).sort();
    expect(ids).toEqual(['carrot', 'onion', 'rice', 'salt'].sort());
    expect(r.unknown).toEqual([]);
  });

  it('extracts a simple German list with regional synonyms', () => {
    const r = parse('Ich habe Reis, Salz, Möhren und Zwiebeln.');
    const ids = r.ingredients.map((i) => i.ingredientId).sort();
    expect(ids).toEqual(['carrot', 'onion', 'rice', 'salt'].sort());
  });

  it('treats German keyboard spellings as equivalent', () => {
    const umlaut = parse('Möhren und Sojasoße');
    const ascii = parse('Moehren und Sojasosse');
    expect(ascii.ingredients.map((i) => i.ingredientId).sort()).toEqual(
      umlaut.ingredients.map((i) => i.ingredientId).sort(),
    );
  });

  it('handles German plurals and regional spellings', () => {
    const r = parse('Karotten, Möhren, Erdäpfel');
    const ids = new Set(r.ingredients.map((i) => i.ingredientId));
    expect(ids.has('carrot')).toBe(true);
    expect(ids.has('potato')).toBe(true);
  });

  it('is forgiving of common misspellings', () => {
    const r = parse('kartofeln, tomatte, zwibel');
    const ids = new Set(r.ingredients.map((i) => i.ingredientId));
    expect(ids.has('potato')).toBe(true);
    expect(ids.has('tomato')).toBe(true);
    expect(ids.has('onion')).toBe(true);
  });

  it('extracts numeric, fraction and word quantities', () => {
    const r = parse('500g Reis, two carrots, 1/2 Gurke, 1 kg Kartoffeln');
    expect(r.ingredients.find((i) => i.ingredientId === 'rice')).toMatchObject({ quantity: 500, unit: 'g' });
    expect(r.ingredients.find((i) => i.ingredientId === 'carrot')?.quantity).toBe(2);
    expect(r.ingredients.find((i) => i.ingredientId === 'cucumber')?.quantity).toBe(0.5);
    expect(r.ingredients.find((i) => i.ingredientId === 'potato')).toMatchObject({ quantity: 1, unit: 'kg' });
  });

  it('parses English constraints with natural variants', () => {
    const r = parse('I have rice and onions, one skillet, without an oven, under 25 minutes, serves four, budget friendly, minimal cleanup, high-protein, electric stove 1 to 9');
    expect(r.constraints).toMatchObject({
      onePan: true,
      noOven: true,
      maxMinutes: 25,
      servings: 4,
      cheap: true,
      fewDishes: true,
      highProtein: true,
      stoveScale: '1-9',
    });
    expect(r.ingredients.map((i) => i.ingredientId).sort()).toEqual(['onion', 'rice']);
  });

  it('parses German constraints', () => {
    const r = parse('Ich habe Reis. Nur eine Pfanne. Kein Ofen. Höchstens 15 Minuten. Für vier Personen. Günstig. Wenig Abwasch.');
    expect(r.constraints).toMatchObject({
      onePan: true,
      noOven: true,
      maxMinutes: 15,
      servings: 4,
      cheap: true,
      fewDishes: true,
    });
  });

  it('recognises gas and induction stove wording', () => {
    expect(parse('rice, induction hob').constraints.stoveScale).toBe('induction');
    expect(parse('Reis, Gasherd').constraints.stoveScale).toBe('gas');
  });

  it('recognises safe German food compounds', () => {
    const r = parse('Kartoffelsuppe, Tomatensauce und Möhrensalat');
    const ids = new Set(r.ingredients.map((i) => i.ingredientId));
    expect(ids.has('potato')).toBe(true);
    expect(ids.has('tomato')).toBe(true);
    expect(ids.has('carrot')).toBe(true);
  });

  it('recognises hyphenated multi-ingredient compounds', () => {
    const r = parse('Kartoffel-Zwiebel-Suppe');
    const ids = new Set(r.ingredients.map((i) => i.ingredientId));
    expect(ids.has('potato')).toBe(true);
    expect(ids.has('onion')).toBe(true);
  });

  it('does not scan arbitrary non-food words for ingredient substrings', () => {
    const r = parse('Reißverschluss und USB Kabel');
    expect(r.ingredients).toHaveLength(0);
    expect(r.unknown.length).toBeGreaterThan(0);
  });

  it('reports unknown terms without crashing', () => {
    const r = parse('rice and yeeezquiz');
    expect(r.ingredients.some((i) => i.ingredientId === 'rice')).toBe(true);
    expect(r.unknown.length).toBeGreaterThan(0);
  });

  it('flags ambiguous terms rather than guessing', () => {
    const r = parse('paprika');
    expect(r.ambiguous).toHaveLength(1);
  });

  it('deduplicates repeats within an input', () => {
    const r = parse('rice, rice, Reis, rice');
    expect(r.ingredients.filter((i) => i.ingredientId === 'rice')).toHaveLength(1);
  });
});
