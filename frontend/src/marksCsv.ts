export type CsvMark = {
  studentName: string;
  registerNumber: string;
  score: number;
  total: number;
};

const parseCsv = (source: string) => {
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === '"') {
      if (quoted && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (quoted) {
        quoted = false;
      } else if (!field) {
        quoted = true;
      } else {
        field += character;
      }
    } else if (character === ',' && !quoted) {
      record.push(field);
      field = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('The CSV has an unclosed quoted field.');
  if (field || record.length) {
    record.push(field);
    records.push(record);
  }

  return records;
};

const normalizeHeader = (value: string) => value.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');

export const parseMarksCsv = (source: string): { rows: CsvMark[]; errors: string[] } => {
  const records = parseCsv(source.replace(/^\uFEFF/, ''));
  if (records.length < 2) throw new Error('The CSV must include a header row and at least one student row.');

  const headers = records[0].map(normalizeHeader);
  const findColumn = (...names: string[]) => headers.findIndex(header => names.includes(header));
  const columns = {
    studentName: findColumn('student name', 'name'),
    registerNumber: findColumn('register number', 'register no', 'roll number', 'roll no', 'rollno'),
    score: findColumn('score', 'marks obtained', 'obtained marks'),
    total: findColumn('total', 'total marks', 'out of')
  };
  if (Object.values(columns).some(column => column < 0)) {
    throw new Error('CSV headers must include Student Name, Register Number, Score, and Total.');
  }

  const rows: CsvMark[] = [];
  const errors: string[] = [];
  const seenRegisterNumbers = new Set<string>();

  records.slice(1).forEach((record, index) => {
    if (record.every(value => !value.trim())) return;
    const rowNumber = index + 2;
    const studentName = record[columns.studentName]?.trim() || '';
    const registerNumber = (record[columns.registerNumber] || '').trim().toUpperCase();
    const scoreValue = (record[columns.score] || '').trim();
    const totalValue = (record[columns.total] || '').trim();
    const score = Number(scoreValue);
    const total = Number(totalValue);

    if (!studentName || !registerNumber) {
      errors.push(`Row ${rowNumber}: student name and register number are required.`);
      return;
    }
    if (seenRegisterNumbers.has(registerNumber)) {
      errors.push(`Row ${rowNumber}: duplicate register number ${registerNumber}.`);
      return;
    }
    seenRegisterNumbers.add(registerNumber);
    if (!scoreValue || !totalValue || !Number.isFinite(score) || !Number.isFinite(total) || score < 0 || total <= 0 || score > total) {
      errors.push(`Row ${rowNumber}: enter a score from 0 to a positive total.`);
      return;
    }

    rows.push({ studentName, registerNumber, score, total });
  });

  if (!rows.length && !errors.length) errors.push('The CSV contains no student rows.');
  return { rows, errors };
};
