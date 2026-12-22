import { validateEnv } from "./env";

const base = {
  DATABASE_URL: "postgresql://x",
  JWT_ACCESS_SECRET: "x".repeat(32),
};

describe("validateEnv", () => {
  it("applies defaults and parses lists", () => {
    const env = validateEnv({ ...base, CORS_ORIGINS: "http://a.test, http://b.test" });
    expect(env.PORT).toBe(4000);
    expect(env.CORS_ORIGINS).toEqual(["http://a.test", "http://b.test"]);
    expect(env.SWAGGER_ENABLED).toBe(true);
  });

  it("reports every invalid variable", () => {
    expect(() => validateEnv({ JWT_ACCESS_SECRET: "short" })).toThrow(
      /DATABASE_URL[\s\S]*JWT_ACCESS_SECRET/,
    );
  });
});
