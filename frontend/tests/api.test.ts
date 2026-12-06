import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { getErrorMessage } from "../src/lib/api";

function axiosErrorWith(data: unknown) {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError("fail", "ERR", config, null, {
    data,
    status: 400,
    statusText: "Bad Request",
    headers: {},
    config,
  });
}

describe("getErrorMessage", () => {
  it("ใช้ message ภาษาไทยจาก backend", () => {
    expect(getErrorMessage(axiosErrorWith({ message: "ไม่พบผู้ใช้", type: "HttpError" }))).toBe(
      "ไม่พบผู้ใช้",
    );
  });

  it("ไม่มี response = ต่อ server ไม่ได้", () => {
    expect(getErrorMessage(new AxiosError("Network Error"))).toBe("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
  });
});
