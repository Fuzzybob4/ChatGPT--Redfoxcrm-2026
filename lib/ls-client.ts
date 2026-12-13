export const LONE_STAR = "008ee027-7e9c-4af0-a771-8da9e4cb95ac";
export const normalize = (s: string) => s.trim().toLowerCase();
export const validEmail = (s: string) => s.length <= 254 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s);
