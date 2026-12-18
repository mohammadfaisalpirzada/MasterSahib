import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { getGoogleSheetsClient } from '@/app/lib/googleSheets';

export const NAB_SHEET_TAB = 'NAB Proforma 2026';
export const NAB_RANGE = `'${NAB_SHEET_TAB}'!A:W`;
export const NAB_DATA_START_ROW = 3; // Row 1 = Headers, Row 2 = Column numbers 1..22
export const LAST_UPDATED_COL_INDEX = 22; // Column W (0-based)
export const PID_COL_INDEX = 12; // Column M (0-based)

export type NabSection = 'personal' | 'appointment' | 'service' | 'salary';

export type NabFieldMeta = {
  index: number;
  key: string;
  label: string;
  urduHint: string;
  section: NabSection;
  locked: boolean;
  optional: boolean;
  placeholder: string;
  multiline: boolean;
};

export const NAB_FIELDS: NabFieldMeta[] = [
  {
    index: 0,
    key: 'sr_no',
    label: 'Sr. No.',
    urduHint: 'سیریل نمبر',
    section: 'personal',
    locked: true,
    optional: false,
    placeholder: '',
    multiline: false,
  },
  {
    index: 1,
    key: 'name',
    label: 'Name',
    urduHint: 'مکمل نام',
    section: 'personal',
    locked: false,
    optional: false,
    placeholder: 'Full Name',
    multiline: false,
  },
  {
    index: 2,
    key: 'father_name',
    label: "Father's Name",
    urduHint: 'والد کا نام',
    section: 'personal',
    locked: false,
    optional: false,
    placeholder: "Father's Full Name",
    multiline: false,
  },
  {
    index: 3,
    key: 'cnic',
    label: 'CNIC Number',
    urduHint: 'شناختی کارڈ نمبر',
    section: 'personal',
    locked: false,
    optional: false,
    placeholder: 'XXXXX-XXXXXXX-X',
    multiline: false,
  },
  {
    index: 4,
    key: 'dob',
    label: 'Date of Birth',
    urduHint: 'تاریخِ پیدائش',
    section: 'personal',
    locked: false,
    optional: false,
    placeholder: 'DD-MM-YYYY',
    multiline: false,
  },
  {
    index: 5,
    key: 'desig_appt',
    label: 'Designation at the time of appointment',
    urduHint: 'تقرری کے وقت عہدہ',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'e.g. Primary School Teacher (PST)',
    multiline: false,
  },
  {
    index: 6,
    key: 'bps_appt',
    label: 'BPS at the time of appointment',
    urduHint: 'تقرری کے وقت بنیادی پے اسکیل',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'e.g. BPS-09',
    multiline: false,
  },
  {
    index: 7,
    key: 'post_appt',
    label: 'Post at the time of appointment',
    urduHint: 'تقرری کے وقت اسامی',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'e.g. PST / JST / Naib Qasid',
    multiline: false,
  },
  {
    index: 8,
    key: 'date_appt',
    label: 'Date of appointment',
    urduHint: 'تقرری کی تاریخ',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'DD-MM-YYYY',
    multiline: false,
  },
  {
    index: 9,
    key: 'date_join',
    label: 'Date of joining',
    urduHint: 'جوائننگ کی تاریخ',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'DD-MM-YYYY',
    multiline: false,
  },
  {
    index: 10,
    key: 'presc_qual',
    label: 'Prescribed qualification for the post at the time of appointment',
    urduHint: 'تقرری کے وقت اسامی کے لیے مقررہ تعلیمی قابلیت',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'e.g. Intermediate Second Division / Bachelor Degree',
    multiline: false,
  },
  {
    index: 11,
    key: 'qual_possessed',
    label: 'Qualification possessed by the appointee at the time of appointment',
    urduHint: 'تقرری کے وقت آپ کی حاصل کردہ تعلیمی و پیشہ ورانہ قابلیت',
    section: 'appointment',
    locked: false,
    optional: false,
    placeholder: 'e.g. B.A / B.Ed / Matric',
    multiline: true,
  },
  {
    index: 12,
    key: 'pid',
    label: 'Personnel No. / Salary Code',
    urduHint: 'پرسنل نمبر / سیلری کوڈ',
    section: 'service',
    locked: true,
    optional: false,
    placeholder: '8-digit PID',
    multiline: false,
  },
  {
    index: 13,
    key: 'date_ret',
    label: 'Date of Retirement',
    urduHint: 'ریٹائرمنٹ کی تاریخ',
    section: 'service',
    locked: false,
    optional: false,
    placeholder: 'DD-MM-YYYY',
    multiline: false,
  },
  {
    index: 14,
    key: 'date_death',
    label: 'Date of Death',
    urduHint: 'تاریخِ وفات (اگر لاگو ہو، ورنہ خالی چھوڑ دیں)',
    section: 'service',
    locked: false,
    optional: true,
    placeholder: 'Leave blank if not applicable',
    multiline: false,
  },
  {
    index: 15,
    key: 'cur_posting',
    label: 'Current Posting & BPS',
    urduHint: 'موجودہ تعیناتی اور بی پی ایس اسکیل',
    section: 'service',
    locked: false,
    optional: false,
    placeholder: 'GGSS Nishtar Road Karachi, Designation, BPS',
    multiline: true,
  },
  {
    index: 16,
    key: 'status',
    label: 'Employee status / Type (Regular, Part-time, Contract etc.)',
    urduHint: 'ملازمت کی نوعیت (ریگولر / کنٹریکٹ وغیرہ)',
    section: 'service',
    locked: false,
    optional: false,
    placeholder: 'Regular',
    multiline: false,
  },
  {
    index: 17,
    key: 'bank_acc',
    label: 'Bank A/C #',
    urduHint: 'بینک اکاؤنٹ / آئی بی اے این نمبر اور برانچ کا نام',
    section: 'salary',
    locked: false,
    optional: false,
    placeholder: 'IBAN / Account No. (Bank Name, Branch)',
    multiline: true,
  },
  {
    index: 18,
    key: 'gross_salary',
    label: 'Current Gross Salary',
    urduHint: 'موجودہ گروس تنخواہ (کل تنخواہ کٹوتی سے پہلے)',
    section: 'salary',
    locked: false,
    optional: false,
    placeholder: 'e.g. Rs. 86,349/-',
    multiline: false,
  },
  {
    index: 19,
    key: 'net_till_2020',
    label: 'Net Salary disbursed to bank since appointment till 30-06-2020',
    urduHint: 'تقرری سے 30-06-2020 تک بینک میں موصول شدہ مجموعی نیٹ تنخواہ',
    section: 'salary',
    locked: false,
    optional: false,
    placeholder: 'e.g. Rs. 2,295,616/- (or leave blank if unavailable)',
    multiline: false,
  },
  {
    index: 20,
    key: 'total_till_2020',
    label: 'Total Salary received since appointment till 30-06-2020',
    urduHint: 'تقرری سے 30-06-2020 تک وصول شدہ کل گروس تنخواہ',
    section: 'salary',
    locked: false,
    optional: false,
    placeholder: 'e.g. Rs. 2,314,494/- (or leave blank if unavailable)',
    multiline: false,
  },
  {
    index: 21,
    key: 'remarks',
    label: 'Remarks',
    urduHint: 'ریمارکس / تقرری آرڈر نمبر و تاریخ',
    section: 'service',
    locked: false,
    optional: true,
    placeholder: 'Order No., Date, Test, or Remarks',
    multiline: true,
  },
];

export type NabDirectoryItem = {
  rowId: string;
  srNo: string;
  name: string;
  missingCount: number;
  lastUpdated: string;
};

const requiredEnv = (key: string): string => {
  const val = process.env[key]?.trim();
  if (!val) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return val;
};

export const getNabSpreadsheetId = (): string => {
  const id =
    process.env.GGSS_NAB_PROFORMA_SPREADSHEET_ID?.trim() ||
    process.env.GGSS_STAFF_SPREADSHEET_ID?.trim();
  if (!id) {
    throw new Error(
      'Missing spreadsheet configuration (GGSS_NAB_PROFORMA_SPREADSHEET_ID or GGSS_STAFF_SPREADSHEET_ID).'
    );
  }
  return id;
};

export const getNabSheetRows = async (): Promise<{
  spreadsheetId: string;
  rows: string[][];
}> => {
  const spreadsheetId = getNabSpreadsheetId();
  const sheets = getGoogleSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: NAB_RANGE,
  });
  const raw = (res.data.values ?? []) as unknown[][];
  const rows = raw.map((r) => r.map((cell) => String(cell ?? '').trim()));
  return { spreadsheetId, rows };
};

export const countMissingFields = (row: string[]): number => {
  let missing = 0;
  for (const field of NAB_FIELDS) {
    if (field.locked || field.optional) continue;
    const val = String(row[field.index] ?? '').trim();
    if (!val) missing += 1;
  }
  return missing;
};

export const getMissingFieldLabels = (row: string[]): string[] => {
  const labels: string[] = [];
  for (const field of NAB_FIELDS) {
    if (field.locked || field.optional) continue;
    const val = String(row[field.index] ?? '').trim();
    if (!val) labels.push(field.label);
  }
  return labels;
};

export const getDirectoryList = (rows: string[][]): NabDirectoryItem[] => {
  if (rows.length < NAB_DATA_START_ROW) return [];
  const list: NabDirectoryItem[] = [];
  for (let i = NAB_DATA_START_ROW - 1; i < rows.length; i += 1) {
    const row = rows[i] || [];
    const name = String(row[1] ?? '').trim();
    if (!name) continue;
    list.push({
      rowId: String(i + 1),
      srNo: String(row[0] ?? '').trim(),
      name,
      missingCount: countMissingFields(row),
      lastUpdated: String(row[LAST_UPDATED_COL_INDEX] ?? '').trim(),
    });
  }
  return list;
};

export const rowToRecordMap = (row: string[]): Record<string, string> => {
  const record: Record<string, string> = {};
  for (const field of NAB_FIELDS) {
    record[field.key] = String(row[field.index] ?? '').trim();
  }
  return record;
};

export const safeEqual = (a: string, b: string): boolean => {
  const aBuf = Buffer.from(String(a), 'utf8');
  const bBuf = Buffer.from(String(b), 'utf8');
  const maxLen = Math.max(aBuf.length, bBuf.length, 1);
  const aPad = Buffer.concat([aBuf, Buffer.alloc(maxLen - aBuf.length)]);
  const bPad = Buffer.concat([bBuf, Buffer.alloc(maxLen - bBuf.length)]);
  const equal = timingSafeEqual(aPad, bPad);
  return equal && aBuf.length === bBuf.length;
};

export const hashPid = (pid: string): string =>
  createHash('sha256').update(String(pid).trim()).digest('hex').slice(0, 16);

type NabTokenPayload = {
  rowNumber: number;
  pidHash: string;
  iat: number;
  exp: number;
};

const NAB_TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const hmacSign = (payload: string): string => {
  const secret = requiredEnv('AUTH_SESSION_SECRET');
  return createHmac('sha256', secret).update(payload).digest('base64url');
};

export const createNabToken = (rowNumber: number, pid: string): string => {
  const now = Date.now();
  const payloadObj: NabTokenPayload = {
    rowNumber,
    pidHash: hashPid(pid),
    iat: now,
    exp: now + NAB_TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  return `${encoded}.${hmacSign(encoded)}`;
};

export const verifyNabToken = (token: string): NabTokenPayload | null => {
  try {
    const dot = token.lastIndexOf('.');
    if (dot === -1) return null;
    const encoded = token.slice(0, dot);
    const sig = token.slice(dot + 1);
    const expectedSig = hmacSign(encoded);
    if (!safeEqual(sig, expectedSig)) return null;
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as NabTokenPayload;
    if (!data.rowNumber || !data.pidHash || !data.exp) return null;
    if (Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
};

export const verifyNabAdminPassword = (password: string): boolean => {
  const expected =
    process.env.GGSS_ADMIN_PASSWORD?.trim() || process.env.ADMIN_PASSWORD?.trim() || '';
  if (!expected) {
    throw new Error('Admin password is not configured on the server.');
  }
  return safeEqual(password, expected);
};

export const saveNabRow = async (
  spreadsheetId: string,
  rowNumber: number,
  values23: string[]
): Promise<void> => {
  const sheets = getGoogleSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${NAB_SHEET_TAB}'!A${rowNumber}:W${rowNumber}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [values23],
    },
  });
};

export const formatPktTimestamp = (): string => {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
    .format(now)
    .replace(/\//g, '-');
  const timePart = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  return `${datePart} ${timePart} PKT`;
};
