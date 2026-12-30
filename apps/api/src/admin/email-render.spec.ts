import { describe, expect, it } from "vitest";
import { extractVariables, hasScript, renderTemplate, stripScripts } from "./email-render";

describe("renderTemplate", () => {
  it("escapes double-brace values and leaves triple-brace values raw", () => {
    const { output } = renderTemplate("Hi {{name}} {{{button}}}", { name: "<b>Ada</b>", button: "<a>Go</a>" });
    expect(output).toBe("Hi &lt;b&gt;Ada&lt;/b&gt; <a>Go</a>");
  });
  it("reports unknown placeholders and renders them empty", () => {
    const r = renderTemplate("A{{ x }}B{{{y}}}", {});
    expect(r.output).toBe("AB");
    expect(r.missing.sort()).toEqual(["x", "y"]);
  });
  it("does not re-expand placeholders inside values", () => {
    expect(renderTemplate("{{a}}", { a: "{{b}}", b: "boom" }).output).toBe("{{b}}");
  });
});

describe("extractVariables", () => {
  it("lists each placeholder once across sources", () => {
    expect(extractVariables("{{name}} {{{link}}}", "Hello {{name}}")).toEqual(["link", "name"]);
  });
});

describe("stripScripts", () => {
  it("removes script blocks, inline handlers and javascript: links", () => {
    const dirty = `<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">go</a><img src=x onerror=alert(1)>`;
    const clean = stripScripts(dirty);
    expect(clean).not.toMatch(/script|onclick|onerror|javascript:/i);
    expect(clean).toContain("<p>Hi</p>");
    expect(hasScript(dirty)).toBe(true);
    expect(hasScript(clean)).toBe(false);
  });
  it("leaves ordinary markup and styles alone", () => {
    const ok = `<style>p{color:red}</style><p class="a">Hi</p>`;
    expect(stripScripts(ok)).toBe(ok);
  });
});
