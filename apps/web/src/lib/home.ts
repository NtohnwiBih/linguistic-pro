/** Where a signed-in, verified person belongs. */
export const homeFor = (role: string | undefined, onboarded: boolean) =>
  role === "ADMIN" ? "/admin" : onboarded ? "/" : "/onboarding";