import { ExecutionContext, ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { ROLES_KEY } from "../decorators/roles.decorator";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { RolesGuard } from "./roles.guard";

const secret = "k".repeat(40);

function ctx(request: object, meta: Record<string, unknown> = {}): ExecutionContext {
  const handler = () => undefined;
  class Controller {}
  return {
    getHandler: () => handler,
    getClass: () => Controller,
    switchToHttp: () => ({ getRequest: () => request }),
    // Reflector reads metadata from the handler/class; emulate via a stubbed reflector below.
    __meta: meta,
  } as unknown as ExecutionContext;
}

const reflectorFor = (meta: Record<string, unknown>) =>
  ({ getAllAndOverride: (key: string) => meta[key] }) as unknown as Reflector;

describe("JwtAuthGuard", () => {
  const jwt = new JwtService({ secret });

  it("lets @Public routes through", async () => {
    const guard = new JwtAuthGuard(jwt, reflectorFor({ [IS_PUBLIC_KEY]: true }));
    await expect(guard.canActivate(ctx({ headers: {} }))).resolves.toBe(true);
  });

  it("rejects missing, malformed and tampered tokens", async () => {
    const guard = new JwtAuthGuard(jwt, reflectorFor({}));
    await expect(guard.canActivate(ctx({ headers: {} }))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    await expect(
      guard.canActivate(ctx({ headers: { authorization: "Basic abc" } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    const forged = await new JwtService({ secret: "z".repeat(40) }).signAsync({
      sub: "u1",
      role: "ADMIN",
    });
    await expect(
      guard.canActivate(ctx({ headers: { authorization: `Bearer ${forged}` } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("attaches the user for a valid token", async () => {
    const guard = new JwtAuthGuard(jwt, reflectorFor({}));
    const token = await jwt.signAsync({ sub: "u1", role: "LEARNER" }, { expiresIn: 60 });
    const request: Record<string, any> = { headers: { authorization: `Bearer ${token}` } };
    await expect(guard.canActivate(ctx(request))).resolves.toBe(true);
    expect(request["user"]).toEqual({ id: "u1", role: "LEARNER" });
  });
});

describe("RolesGuard", () => {
  const run = (role: string, required?: string[]) =>
    new RolesGuard(reflectorFor(required ? { [ROLES_KEY]: required } : {})).canActivate(
      ctx({ user: { id: "u", role } }),
    );

  it("allows routes without role metadata", () => expect(run("LEARNER")).toBe(true));
  it("allows a matching role", () => expect(run("REVIEWER", ["REVIEWER"])).toBe(true));
  it("always allows ADMIN", () => expect(run("ADMIN", ["REVIEWER"])).toBe(true));
  it("rejects other roles", () =>
    expect(() => run("LEARNER", ["REVIEWER"])).toThrow(ForbiddenException));
});
