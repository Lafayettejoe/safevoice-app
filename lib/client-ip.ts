// On Vercel the first address in x-forwarded-for is the real visitor.
// Used only to count tries in memory. It is never saved anywhere.
export function getClientIp(request: Request): string {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return request.headers.get("x-real-ip") ?? "unknown";
}