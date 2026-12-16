type DateInput = Date | number | string

type NumberOptions = {
  /** Shows the `+` on positive values, as in "+12%". */
  signed?: boolean
  fractionDigits?: number
}

type CurrencyOptions = {
  signed?: boolean
  /** `false` drops the cents: "$400". */
  cents?: boolean
}

type DateOptions = { timeZone?: string }

type RangeOptions = DateOptions & {
  /** With it, the year shows when the range is not in the year of `now`. */
  now?: DateInput
}

/* A fixed default time zone keeps the output independent of the machine that renders. */
const DEFAULT_TIME_ZONE = "America/Sao_Paulo"
const LOCALE = "en-US"
const NBSP = "\u00a0"
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

const toDate = (input: DateInput) =>
  input instanceof Date ? input : new Date(input)

const isValidDate = (input: DateInput) => !Number.isNaN(toDate(input).getTime())

/* A date without time, like the DatePicker value, is a calendar day: read as UTC, it never slips to the day before. */
const isDateOnly = (input: DateInput): input is string =>
  typeof input === "string" && DATE_ONLY.test(input)

function resolve(input: DateInput, options: DateOptions) {
  if (isDateOnly(input))
    return { date: new Date(`${input}T00:00:00Z`), timeZone: "UTC" }
  return {
    date: toDate(input),
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }
}

/* The sign is only for real negatives: a rounded "−0" comes out unsigned. */
const sign = (signed?: boolean) => (signed ? "exceptZero" : "negative")

const MINUS = "−"

/* The minus is U+2212, as wide as the +; Intl writes a hyphen. */
function formatSigned(value: number, options: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(LOCALE, options)
    .formatToParts(value)
    .map((part) => (part.type === "minusSign" ? MINUS : part.value))
    .join("")
}

function formatCurrency(value: number, options: CurrencyOptions = {}) {
  const digits = options.cents === false ? 0 : 2
  return formatSigned(value, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: sign(options.signed),
  })
}

function formatPercent(value: number, options: NumberOptions = {}) {
  return formatSigned(value / 100, {
    style: "percent",
    maximumFractionDigits: options.fractionDigits ?? 1,
    signDisplay: sign(options.signed),
  })
}

function formatNumber(value: number, options: NumberOptions = {}) {
  return formatSigned(value, {
    maximumFractionDigits: options.fractionDigits ?? 2,
    signDisplay: sign(options.signed),
  })
}

function formatCompact(value: number, options: NumberOptions = {}) {
  return formatSigned(value, {
    notation: "compact",
    maximumFractionDigits: options.fractionDigits ?? 1,
    signDisplay: sign(options.signed),
  })
}

/* A typed amount: "$1,200.50" becomes 1200.5. The comma always groups, the sign is dropped ("-50" is 50) and no digit gives NaN. */
function parseAmount(text: string) {
  const digits = text.replace(/[^\d.]/g, "")
  return digits === "" ? Number.NaN : Number(digits)
}

const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"])
const HERE = "relative.invalid"

/* Resolves against a host that does not exist: a relative link stays on it, and a non-URL gives undefined. */
function resolveHref(href: string) {
  try {
    return new URL(href, `https://${HERE}`)
  } catch {
    return undefined
  }
}

/* Returns the raw href: <a> reads it with the same URL parser, which drops the spaces and tabs that would hide a `javascript:`. */
function safeHref(href: string | undefined) {
  if (!href) return undefined
  const url = resolveHref(href)
  return url && SAFE_PROTOCOLS.has(url.protocol) ? href : undefined
}

/* `//host` and `/\host` lead to another site without starting with http: the resolved host decides. */
function isExternalHref(href: string) {
  const url = resolveHref(href)
  if (!url) return false
  return (
    (url.protocol === "http:" || url.protocol === "https:") && url.host !== HERE
  )
}

/* The count with the word in the right number: "1 post", "6 posts", "1,320 comments". */
function formatCount(count: number, one: string, many: string) {
  return `${formatNumber(count)} ${Math.abs(count) === 1 ? one : many}`
}

function durationParts(totalSeconds: number) {
  const total = Number.isFinite(totalSeconds)
    ? Math.max(0, Math.floor(totalSeconds))
    : 0
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`

const millis = (totalSeconds: number) =>
  totalSeconds > 0 && totalSeconds < 0.9995
    ? Math.round(totalSeconds * 1000)
    : undefined

function formatDuration(
  totalSeconds: number,
  options: { style?: "short" | "long" } = {},
) {
  const long = options.style === "long"
  const ms = millis(totalSeconds)
  if (ms !== undefined)
    return long ? plural(ms, "millisecond", "milliseconds") : `${ms}${NBSP}ms`
  const { hours, minutes, seconds } = durationParts(totalSeconds)
  const unit = (count: number, short: string, one: string, many: string) =>
    long ? plural(count, one, many) : `${count}${NBSP}${short}`
  const join = (big: string, small: string) =>
    long ? `${big} and ${small}` : `${big} ${small}`
  if (hours > 0) {
    const h = unit(hours, "h", "hour", "hours")
    return minutes > 0 ? join(h, unit(minutes, "min", "minute", "minutes")) : h
  }
  if (minutes > 0) {
    const m = unit(minutes, "min", "minute", "minutes")
    return seconds > 0 ? join(m, unit(seconds, "s", "second", "seconds")) : m
  }
  return unit(seconds, "s", "second", "seconds")
}

/* The media clock: "0:42", "12:05" and, with hours, "1:05:09". */
function formatClock(totalSeconds: number) {
  const { hours, minutes, seconds } = durationParts(totalSeconds)
  const pad = (value: number) => String(value).padStart(2, "0")
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`
}

/* The `dateTime` value of a <time> that marks a duration. */
function isoDuration(totalSeconds: number) {
  const ms = millis(totalSeconds)
  if (ms !== undefined) return `PT${ms / 1000}S`
  const { hours, minutes, seconds } = durationParts(totalSeconds)
  const h = hours > 0 ? `${hours}H` : ""
  const m = minutes > 0 ? `${minutes}M` : ""
  const s = seconds > 0 || (!h && !m) ? `${seconds}S` : ""
  return `PT${h}${m}${s}`
}

type Parts = Partial<Record<Intl.DateTimeFormatPartTypes, string>>

function dateParts(
  input: DateInput,
  options: DateOptions,
  format: Intl.DateTimeFormatOptions,
): Parts | undefined {
  const { date, timeZone } = resolve(input, options)
  if (Number.isNaN(date.getTime())) return undefined
  const parts: Parts = {}
  for (const part of new Intl.DateTimeFormat(LOCALE, {
    ...format,
    timeZone,
  }).formatToParts(date))
    parts[part.type] = part.value
  return parts
}

function formatTime(date: DateInput, options: DateOptions = {}) {
  const p = dateParts(date, options, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
  return p ? `${p.hour}:${p.minute}` : ""
}

/* Without the weekday: "Dec 3", and "Dec 3, 2025" with `year`. */
function formatDate(
  date: DateInput,
  options: DateOptions & { year?: boolean } = {},
) {
  const p = dateParts(date, options, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
  if (!p) return ""
  return options.year ? `${p.month} ${p.day}, ${p.year}` : `${p.month} ${p.day}`
}

function formatDay(date: DateInput, options: DateOptions = {}) {
  const p = dateParts(date, options, { weekday: "short" })
  return p ? `${p.weekday}, ${formatDate(date, options)}` : ""
}

function formatDayTime(date: DateInput, options: DateOptions = {}) {
  const day = formatDay(date, options)
  return day && !isDateOnly(date) ? `${day}, ${formatTime(date, options)}` : day
}

function formatMonth(date: DateInput, options: DateOptions = {}) {
  const p = dateParts(date, options, { month: "long", year: "numeric" })
  return p ? `${p.month} ${p.year}` : ""
}

type WeekdayStyle = "short" | "long"

function formatWeekday(
  date: DateInput,
  style: WeekdayStyle = "short",
  options: DateOptions = {},
) {
  return dateParts(date, options, { weekday: style })?.weekday ?? ""
}

function formatWeekdayDay(
  date: DateInput,
  style: WeekdayStyle = "short",
  options: DateOptions = {},
) {
  const weekday = formatWeekday(date, style, options)
  const day = dateParts(date, options, { day: "numeric" })?.day
  if (!weekday || !day) return ""
  return style === "long" ? `${weekday}, ${day}` : `${weekday} ${day}`
}

function formatMonthName(date: DateInput, options: DateOptions = {}) {
  return dateParts(date, options, { month: "long" })?.month ?? ""
}

function formatDayMonthLong(date: DateInput, options: DateOptions = {}) {
  const p = dateParts(date, options, { day: "numeric", month: "long" })
  return p ? `${p.month} ${p.day}` : ""
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const

/* Base 1024, as the file system shows it: 245760 bytes become "240 KB". */
function formatBytes(bytes: number) {
  let value = Number.isFinite(bytes) ? Math.max(0, bytes) : 0
  let unit = 0
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const fractionDigits = unit > 0 && value < 10 ? 1 : 0
  return `${formatNumber(value, { fractionDigits })}${NBSP}${BYTE_UNITS[unit]}`
}

/* The `title` text: the full date, and the time when there is one. */
function formatFullDate(date: DateInput, options: DateOptions = {}) {
  const { date: value, timeZone } = resolve(date, options)
  if (Number.isNaN(value.getTime())) return ""
  const day = new Intl.DateTimeFormat(LOCALE, {
    dateStyle: "full",
    timeZone,
  }).format(value)
  return isDateOnly(date) ? day : `${day}, ${formatTime(date, options)}`
}

function calendarDay(input: DateInput, options: DateOptions) {
  const p = dateParts(input, options, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
  const [year, month, day] = [p?.year, p?.month, p?.day].map(Number)
  return { year, month, day, days: Date.UTC(year, month - 1, day) / 86_400_000 }
}

/* Calendar days from `b` to `a` in the time zone: 1 when `a` is the day after `b`. NaN with an invalid date. */
function calendarDayDiff(a: DateInput, b: DateInput, timeZone?: string) {
  const options = { timeZone }
  return calendarDay(a, options).days - calendarDay(b, options).days
}

/* "Dec 14 – 20", "Nov 28 – Dec 3"; the year shows when the range is not in the year of `now`. */
function formatDateRange(
  start: DateInput,
  end: DateInput,
  options: RangeOptions = {},
) {
  if (!isValidDate(start) || !isValidDate(end)) return ""
  const from = calendarDay(start, options)
  const to = calendarDay(end, options)
  const now =
    options.now === undefined ? undefined : calendarDay(options.now, options)
  const year =
    now !== undefined && (from.year !== now.year || to.year !== now.year)
  const last = formatDate(end, { ...options, year })
  if (from.days === to.days) return last
  if (from.year !== to.year)
    return `${formatDate(start, { ...options, year })} – ${last}`
  if (from.month === to.month)
    return `${formatDate(start, options)} – ${year ? `${to.day}, ${to.year}` : to.day}`
  return `${formatDate(start, options)} – ${last}`
}

function relativeDay(days: number, time: string, fallback: string) {
  if (days === 0) return time ? fallback : "today"
  if (days === 1) return time ? `yesterday, ${time}` : "yesterday"
  if (days === -1) return time ? `tomorrow at ${time}` : "tomorrow"
  return fallback
}

function formatRelative(
  date: DateInput,
  now: DateInput,
  options: DateOptions = {},
) {
  if (!isValidDate(date) || !isValidDate(now)) return ""
  const diff = Math.round(
    (toDate(now).getTime() - toDate(date).getTime()) / 1000,
  )
  const abs = Math.abs(diff)
  const span = (value: number, unit: string) =>
    diff < 0 ? `in ${value}${NBSP}${unit}` : `${value}${NBSP}${unit} ago`
  const timed = !isDateOnly(date)
  if (timed && abs < 60) return "now"
  if (timed && abs < 3600) return span(Math.floor(abs / 60), "min")
  const then = calendarDay(date, options)
  const today = calendarDay(now, options)
  const day = formatDay(date, options)
  const far = then.year === today.year ? day : `${day}, ${then.year}`
  const time = timed ? formatTime(date, options) : ""
  const sameDay = span(Math.floor(abs / 3600), "h")
  return relativeDay(
    today.days - then.days,
    time,
    today.days === then.days ? sameDay : far,
  )
}

export type {
  CurrencyOptions,
  DateInput,
  DateOptions,
  NumberOptions,
  RangeOptions,
  WeekdayStyle,
}
export {
  calendarDayDiff,
  DEFAULT_TIME_ZONE,
  formatBytes,
  formatClock,
  formatCompact,
  formatCount,
  formatCurrency,
  formatDate,
  formatDateRange,
  formatDay,
  formatDayMonthLong,
  formatDayTime,
  formatDuration,
  formatFullDate,
  formatMonth,
  formatMonthName,
  formatNumber,
  formatPercent,
  formatRelative,
  formatTime,
  formatWeekday,
  formatWeekdayDay,
  isDateOnly,
  isExternalHref,
  isoDuration,
  isValidDate,
  parseAmount,
  safeHref,
  toDate,
}
