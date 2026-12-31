export const problem = (status: number, code: string, message: string, fieldErrors: Record<string, string> = {}) =>
  Response.json({ code, message, fieldErrors, requestId: crypto.randomUUID() }, { status });
