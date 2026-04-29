export function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function formatViews(views: number): string {
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(views);
}

export function formatSubscribers(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M подписчиков`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K подписчиков`;
  }
  return `${count} подписчиков`;
}

export function formatFileSize(bytes: number): string {
  const gb = bytes / (1024 * 1024 * 1024);
  const mb = bytes / (1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  return `${mb.toFixed(0)} MB`;
}

export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffSec < 60) return "только что";
  if (diffMin < 60)
    return `${diffMin} ${pluralMinutes(diffMin)} назад`;
  if (diffHour < 24)
    return `${diffHour} ${pluralHours(diffHour)} назад`;
  if (diffDay < 7)
    return `${diffDay} ${pluralDays(diffDay)} назад`;
  if (diffWeek < 5)
    return `${diffWeek} ${pluralWeeks(diffWeek)} назад`;
  if (diffMonth < 12)
    return `${diffMonth} ${pluralMonths(diffMonth)} назад`;
  return `${diffYear} ${pluralYears(diffYear)} назад`;
}

function pluralMinutes(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "минут";
  if (r === 1) return "минуту";
  if (r >= 2 && r <= 4) return "минуты";
  return "минут";
}

function pluralHours(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "часов";
  if (r === 1) return "час";
  if (r >= 2 && r <= 4) return "часа";
  return "часов";
}

function pluralDays(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "дней";
  if (r === 1) return "день";
  if (r >= 2 && r <= 4) return "дня";
  return "дней";
}

function pluralWeeks(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "недель";
  if (r === 1) return "неделю";
  if (r >= 2 && r <= 4) return "недели";
  return "недель";
}

function pluralMonths(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "месяцев";
  if (r === 1) return "месяц";
  if (r >= 2 && r <= 4) return "месяца";
  return "месяцев";
}

function pluralYears(n: number) {
  const r = n % 10;
  const r100 = n % 100;
  if (r100 >= 11 && r100 <= 14) return "лет";
  if (r === 1) return "год";
  if (r >= 2 && r <= 4) return "года";
  return "лет";
}

export function generateId(): string {
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
