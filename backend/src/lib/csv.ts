import { z } from "zod";
import type { ImportedStudentDto, StudentCsvPreviewDto, StudentCsvRowDto } from "@collab/shared";

const columns = [
  "studentId",
  "cmuAccount",
  "firstnameTh",
  "lastnameTh",
  "firstnameEn",
  "lastnameEn",
] as const;
const requiredColumns = ["studentId", "cmuAccount", "firstnameTh", "lastnameTh"] as const;

const studentSchema = z.object({
  studentId: z.string().trim().min(1, "ต้องระบุ studentId"),
  cmuAccount: z.email("cmuAccount ต้องเป็นอีเมล").transform((value) => value.toLowerCase()),
  firstnameTh: z.string().trim().min(1, "ต้องระบุ firstnameTh"),
  lastnameTh: z.string().trim().min(1, "ต้องระบุ lastnameTh"),
  firstnameEn: z.string().trim().optional().default(""),
  lastnameEn: z.string().trim().optional().default(""),
});

export type ImportedStudent = ImportedStudentDto;
export type CsvStudentRow = StudentCsvRowDto;

function parseRecords(content: string): string[][] {
  const input = content.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i]!;
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error("CSV มีเครื่องหมายอัญประกาศไม่ครบ");
  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

export function parseStudentCsv(content: string): StudentCsvPreviewDto {
  const records = parseRecords(content);
  const headers = records[0]?.map((header) => header.trim()) ?? [];
  const missing = requiredColumns.filter((column) => !headers.includes(column));
  const unexpected = headers.filter((header) => !(columns as readonly string[]).includes(header));
  const duplicate = headers.find((header, index) => headers.indexOf(header) !== index);
  if (!headers.length || missing.length || unexpected.length || duplicate) {
    throw new Error(
      [
        missing.length ? `ขาดคอลัมน์: ${missing.join(", ")}` : "",
        unexpected.length ? `คอลัมน์ไม่รองรับ: ${unexpected.join(", ")}` : "",
        duplicate ? `คอลัมน์ซ้ำ: ${duplicate}` : "",
      ]
        .filter(Boolean)
        .join("; ") || "ไม่พบแถวหัวตาราง",
    );
  }

  const indexes = new Map(headers.map((header, index) => [header, index]));
  const rows = records.slice(1).map((record, index): CsvStudentRow => {
    if (record.length !== headers.length) {
      return { rowNumber: index + 2, error: "จำนวนคอลัมน์ไม่ตรงกับหัวตาราง" };
    }
    const values = Object.fromEntries(
      columns.map((column) => [column, record[indexes.get(column)!] ?? ""]),
    );
    const parsed = studentSchema.safeParse(values);
    if (!parsed.success) {
      return {
        rowNumber: index + 2,
        error: parsed.error.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", "),
      };
    }
    return { rowNumber: index + 2, student: parsed.data };
  });
  return { columns: headers, rows };
}
