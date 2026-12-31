import { describe, expect, it } from "vitest";
import { parseStudentCsv } from "../src/lib/csv.ts";

describe("CSV roster import", () => {
  it("parses BOM, CRLF and Thai names", () => {
    const result = parseStudentCsv(
      "\uFEFFstudentId,cmuAccount,firstnameTh,lastnameTh,firstnameEn,lastnameEn\r\n" +
        "650000001,student@cmu.ac.th,สมชาย,ใจดี,Somchai,Jaidee\r\n",
    );
    expect(result.rows).toEqual([
      {
        rowNumber: 2,
        student: {
          studentId: "650000001",
          cmuAccount: "student@cmu.ac.th",
          firstnameTh: "สมชาย",
          lastnameTh: "ใจดี",
          firstnameEn: "Somchai",
          lastnameEn: "Jaidee",
        },
      },
    ]);
  });

  it("reports invalid rows without discarding valid rows", () => {
    const result = parseStudentCsv(
      "studentId,cmuAccount,firstnameTh,lastnameTh\n" +
        "650000001,student@cmu.ac.th,สมชาย,ใจดี\n" +
        "650000002,not-an-email,หญิง,ใจดี\n",
    );
    expect(result.rows[0]?.student?.studentId).toBe("650000001");
    expect(result.rows[1]?.error).toContain("cmuAccount");
  });

  it("rejects missing columns and malformed quotes", () => {
    expect(() => parseStudentCsv("studentId,cmuAccount\n1,a@cmu.ac.th")).toThrow("ขาดคอลัมน์");
    expect(() =>
      parseStudentCsv('studentId,cmuAccount,firstnameTh,lastnameTh\n1,a@cmu.ac.th,"ชื่อ,สกุล'),
    ).toThrow("อัญประกาศ");
  });
});
