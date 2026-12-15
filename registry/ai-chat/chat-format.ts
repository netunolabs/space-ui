type DateInput = Date | number | string

type NumberOptions = {
  /** Mostra o `+` nos positivos, como em "+12%". */
  signed?: boolean
  fractionDigits?: number
}

type CurrencyOptions = {
  signed?: boolean
  /** `false` tira os centavos: "R$ 400". */
  cents?: boolean
}

type DateOptions = { timeZone?: string }

type RangeOptions = DateOptions & {
  /** Com ele, o ano aparece quando o intervalo não é do ano de `now`. */
  now?: DateInput
}

/* O fuso padrão é o de Brasília para a saída não depender da máquina que renderiza. */
const DEFAULT_TIME_ZONE = "America/Sao_Paulo"
const LOCALE = "pt-BR"
const NBSP = "\u00a0"
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

const toDate = (input: DateInput) =>
  input instanceof Date ? input : new Date(input)

const isValidDate = (input: DateInput) => !Number.isNaN(toDate(input).getTime())

/* Uma data sem hora, como a do DatePicker, é um dia do calendário: lida em UTC, não vira o dia anterior. */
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

/* O sinal só nos negativos de verdade: "−0" arredondado sai sem sinal. */
const sign = (signed?: boolean) => (signed ? "exceptZero" : "negative")

const MINUS = "−"

/* O menos é o U+2212 do protótipo, da largura do +; o Intl do pt-BR escreve o hífen. */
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
    currency: "BRL",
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

/* O valor digitado em pt-BR: "R$ 1.200,50" vira 1200.5. O ponto é sempre milhar, o sinal cai ("-50" vira 50) e sem algarismo vira NaN. */
function parseAmount(text: string) {
  const digits = text
    .replace(/[^\d,.]/g, "")
    .replace(/\./g, "")
    .replace(",", ".")
  return digits === "" ? Number.NaN : Number(digits)
}

const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"])
const HERE = "relative.invalid"

/* Resolve contra um host que não existe: o link relativo fica nele, e o que não é URL dá undefined. */
function resolveHref(href: string) {
  try {
    return new URL(href, `https://${HERE}`)
  } catch {
    return undefined
  }
}

/* Devolve o href cru: o <a> o lê com o mesmo parser do URL, que tira o espaço e o tab que esconderiam um `javascript:`. */
function safeHref(href: string | undefined) {
  if (!href) return undefined
  const url = resolveHref(href)
  return url && SAFE_PROTOCOLS.has(url.protocol) ? href : undefined
}

/* O `//host` e o `/\host` levam a outro site sem começar por http: quem decide é o host resolvido. */
function isExternalHref(href: string) {
  const url = resolveHref(href)
  if (!url) return false
  return (
    (url.protocol === "http:" || url.protocol === "https:") && url.host !== HERE
  )
}

/* A contagem com a palavra no número certo: "1 post", "6 posts", "1.320 comentários". */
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
    return long ? plural(ms, "milissegundo", "milissegundos") : `${ms}${NBSP}ms`
  const { hours, minutes, seconds } = durationParts(totalSeconds)
  const unit = (count: number, short: string, one: string, many: string) =>
    long ? plural(count, one, many) : `${count}${NBSP}${short}`
  const join = (big: string, small: string) =>
    long ? `${big} e ${small}` : `${big} ${small}`
  if (hours > 0) {
    const h = unit(hours, "h", "hora", "horas")
    return minutes > 0 ? join(h, unit(minutes, "min", "minuto", "minutos")) : h
  }
  if (minutes > 0) {
    const m = unit(minutes, "min", "minuto", "minutos")
    return seconds > 0 ? join(m, unit(seconds, "s", "segundo", "segundos")) : m
  }
  return unit(seconds, "s", "segundo", "segundos")
}

/* O relógio de mídia: "0:42", "12:05" e, com horas, "1:05:09". */
function formatClock(totalSeconds: number) {
  const { hours, minutes, seconds } = durationParts(totalSeconds)
  const pad = (value: number) => String(value).padStart(2, "0")
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`
}

/* O valor do `dateTime` de um <time> que marca uma duração. */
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
    parts[part.type] = part.value.replace(".", "")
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

/* Sem o dia da semana: "3 dez", e "3 dez de 2025" com `year`. */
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
  return options.year
    ? `${p.day} ${p.month} de ${p.year}`
    : `${p.day} ${p.month}`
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
  return p ? `${p.month} de ${p.year}` : ""
}

type WeekdayStyle = "short" | "long"

/* O longo perde o "-feira", como no calendário: "quinta", "sábado". */
function formatWeekday(
  date: DateInput,
  style: WeekdayStyle = "short",
  options: DateOptions = {},
) {
  const p = dateParts(date, options, { weekday: style })
  return p?.weekday?.replace(/-feira$/, "") ?? ""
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

/* O primeiro dia leva o ordinal, como se escreve no Brasil: "1º de janeiro", "2 de janeiro". */
function formatDayMonthLong(date: DateInput, options: DateOptions = {}) {
  const p = dateParts(date, options, { day: "numeric", month: "long" })
  if (!p) return ""
  return `${p.day === "1" ? "1º" : p.day} de ${p.month}`
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB"] as const

/* Base 1024, como o sistema de arquivos mostra: 245760 bytes viram "240 KB". */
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

/* O texto do `title`: a data por extenso e a hora, quando há hora. */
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
  return { year, month, days: Date.UTC(year, month - 1, day) / 86_400_000 }
}

/* Dias de calendário de `b` até `a`, no fuso: 1 quando `a` é o dia seguinte a `b`. NaN com data inválida. */
function calendarDayDiff(a: DateInput, b: DateInput, timeZone?: string) {
  const options = { timeZone }
  return calendarDay(a, options).days - calendarDay(b, options).days
}

/* "14 a 20 dez", "28 nov a 3 dez"; o ano entra quando o intervalo não é do ano de `now`. */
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
    return `${formatDate(start, { ...options, year })} a ${last}`
  if (from.month === to.month)
    return `${dateParts(start, options, { day: "numeric" })?.day} a ${last}`
  return `${formatDate(start, options)} a ${last}`
}

function relativeDay(days: number, time: string, fallback: string) {
  if (days === 0) return time ? fallback : "hoje"
  if (days === 1) return time ? `ontem, ${time}` : "ontem"
  if (days === -1) return time ? `amanhã às ${time}` : "amanhã"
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
    diff < 0 ? `em ${value}${NBSP}${unit}` : `há ${value}${NBSP}${unit}`
  const timed = !isDateOnly(date)
  if (timed && abs < 60) return "agora"
  if (timed && abs < 3600) return span(Math.floor(abs / 60), "min")
  const then = calendarDay(date, options)
  const today = calendarDay(now, options)
  const day = formatDay(date, options)
  const far = then.year === today.year ? day : `${day} de ${then.year}`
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
