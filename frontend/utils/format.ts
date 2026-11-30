function pad(value: number) {
  return value.toString().padStart(2, "0");
}

export function formatTimer(expiresAt: string, now: number = Date.now()) {
  const remainingMs = new Date(expiresAt).getTime() - now;
  if (remainingMs <= 0) {
    return "00:00";
  }
  const totalSeconds = Math.floor(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatExpiry(expiresAt: string, now: number = Date.now()) {
  const remainingMs = new Date(expiresAt).getTime() - now;
  if (remainingMs <= 0) {
    return "Expired";
  }
  const minutes = Math.floor(remainingMs / 60_000);
  if (minutes >= 60) {
    return `Expires in ${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }
  return `Expires in ${minutes}m`;
}

export function formatTimeAgo(isoDate: string, now: number = Date.now()) {
  const diffMinutes = Math.floor((now - new Date(isoDate).getTime()) / 60_000);
  if (diffMinutes < 1) {
    return "just now";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const hours = Math.floor(diffMinutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  return `${Math.floor(hours / 24)}d ago`;
}

export function initialsOf(username: string) {
  const cleaned = username.replace(/[^A-Za-z0-9_]/g, "");
  return cleaned.slice(0, 2).toUpperCase() || "SQ";
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function formatDissolveLabel(minutes: number) {
  return minutes >= 60 ? `${minutes / 60} hour${minutes >= 120 ? "s" : ""}` : `${minutes} mins`;
}
