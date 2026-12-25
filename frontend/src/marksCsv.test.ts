// Runtime validation coverage for: CSV marks parsing and validation.
import { describe, expect, it } from 'vitest';
import { parseMarksCsv } from './marksCsv';

describe('parseMarksCsv', () => {
  it('parses quoted names, escaped quotes, BOM, and alternate headers', () => {
    const result = parseMarksCsv('\uFEFFName,Roll No,Marks Obtained,Total Marks\r\n"Smith, ""Sam""",r-1,30,60\r\n');

    expect(result).toEqual({
      rows: [{ studentName: 'Smith, "Sam"', registerNumber: 'R-1', score: 30, total: 60 }],
      errors: []
    });
  });

  it('reports invalid scores and duplicate register numbers with CSV row numbers', () => {
    const result = parseMarksCsv('Student Name,Register Number,Score,Total\nAlice,R1,61,60\nBob,R1,30,60\n');

    expect(result.rows).toEqual([]);
    expect(result.errors).toEqual([
      'Row 2: enter a score from 0 to a positive total.',
      'Row 3: duplicate register number R1.'
    ]);
  });

  it('rejects an unclosed quoted field', () => {
    expect(() => parseMarksCsv('Student Name,Register Number,Score,Total\n"Alice,R1,30,60')).toThrow('unclosed quoted field');
  });
});
