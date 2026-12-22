import { describe, expect, it } from "vitest";

import { clampScore, htmlToText, resumeStage } from "@/lib/research";

describe("resumeStage", () => {
  it("starts again at search when nothing was found", () => {
    expect(resumeStage({ sourceCount: 0, hasNotes: false, hasReport: false })).toBe("searching");
  });
  it("continues at reading once sources exist", () => {
    expect(resumeStage({ sourceCount: 4, hasNotes: false, hasReport: false })).toBe("reading");
  });
  it("continues at writing once pages were read", () => {
    expect(resumeStage({ sourceCount: 4, hasNotes: true, hasReport: false })).toBe("writing");
  });
  it("only repeats the review once a report exists", () => {
    expect(resumeStage({ sourceCount: 4, hasNotes: false, hasReport: true })).toBe("reviewing");
  });
});

describe("htmlToText", () => {
  it("keeps the article text and drops scripts, styles and navigation", () => {
    const html =
      "<html><head><style>p{color:red}</style><script>alert(1)</script></head><body><nav>Home</nav><h1>Solar &amp; wind</h1><p>Costs fell.</p></body></html>";
    expect(htmlToText(html)).toBe("Solar & wind\nCosts fell.");
  });
});

describe("clampScore", () => {
  it("keeps scores between 0 and 100", () => {
    expect([clampScore(140), clampScore(-3), clampScore(71.6)]).toEqual([100, 0, 72]);
  });
});
