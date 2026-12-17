import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv-parser";
import { toCsv } from "./csv-serialize";

describe("toCsv: quoting", () => {
  it("quotes fields containing commas", () => {
    expect(toCsv([["first,last", "city"]])).toBe('"first,last",city');
  });

  it("escapes double quotes by doubling them", () => {
    expect(toCsv([['say "hello"', "world"]])).toBe('"say ""hello""",world');
  });

  it("quotes fields containing LF and CRLF newlines", () => {
    expect(toCsv([["line 1\nline 2", "next"], ["line 1\r\nline 2", "next"]])).toBe(
      '"line 1\nline 2",next\n"line 1\r\nline 2",next',
    );
  });

  it("quotes fields with leading or trailing whitespace", () => {
    expect(toCsv([[" leading", "trailing ", "  both  ", "middle space"]])).toBe(
      '" leading","trailing ","  both  ",middle space',
    );
  });
});

describe("toCsv: empty values", () => {
  it("serializes an empty collection", () => {
    expect(toCsv([])).toBe("");
  });

  it("preserves empty cells and empty rows in the serialized output", () => {
    expect(toCsv([["a", "", "c"], [], ["", ""]])).toBe("a,,c\n\n,");
  });
});

describe("toCsv: round trips", () => {
  it("round-trips rows containing quoted values and empty cells", () => {
    const rows = [
      ["name", "description", "note", "optional"],
      ["Ada", "Research, development", 'Said "hello"', ""],
      ["Grace", "line 1\nline 2", " padded ", "available"],
      ["Linus", "Windows\r\nLinux", "", "done"],
    ];

    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });

  it("round-trips ordinary rows with empty leading, middle, and trailing cells", () => {
    const rows = [
      ["", "middle", ""],
      ["left", "", "right"],
      ["", "", ""],
    ];

    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});
