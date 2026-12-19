import { describe, expect, it } from "vitest";
import { checkAts } from "./ats-check";

describe("ATS resume checks", () => {
  const completeResume = `section,title,subtitle,date,details
Name,Alex Morgan,Software Engineer,,
Contact,,,,alex@example.com | +1 415 555 0134
Experience,Software Engineer,Northstar Labs,Mar 2024 – Present,Improved service latency by 20%.
Education,B.S. Computer Science,Pacific State University,2024,`;

  it("returns no warnings for a complete one-page resume", () => {
    expect(checkAts(completeResume)).toEqual([]);
  });

  it("reports missing sections, contact details, long bullets, extra pages, and photos", () => {
    const warnings = checkAts(
      `section,title,subtitle,date,details
Name,Alex Morgan,Engineer,,
Contact,,,,alex@example.com
Photo,,,,https://example.com/photo.jpg`,
      { longBulletCount: 1, pageCount: 2 },
    );

    expect(warnings).toEqual([
      "Add an Experience section.",
      "Add an Education section.",
      "Add both an email address and phone number to the contact line.",
      "Shorten bullets that wrap to more than two lines.",
      "This resume spans more than one page.",
      "Remove the photo for ATS submission; ATS templates ignore photos.",
    ]);
  });
});
