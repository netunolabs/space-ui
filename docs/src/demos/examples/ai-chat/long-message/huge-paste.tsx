import { LongMessage } from "@/components/ui/ai-chat/long-message"

const products = ["Holiday Kit", "Serum C", "Moisturizer", "Pouch"]
const cities = ["Curitiba", "São Paulo", "Porto Alegre", "Belo Horizonte"]

const orders = Array.from({ length: 400 }, (_, index) => {
  const product = products[index % products.length]
  const city = cities[(index * 3) % cities.length]
  const day = String((index % 14) + 1).padStart(2, "0")
  return `${48_000 + index};2026-12-${day};${product};${city};${index % 5 === 0 ? "exchange" : "delivered"}`
})

const exported = ["order;date;product;city;status", ...orders].join("\n")

export default function LongMessageHugePaste() {
  return (
    <LongMessage
      side="end"
      previewLength={2000}
      className="w-full max-w-xl"
      bodyClassName="ml-auto max-w-[85%] rounded-xl border bg-surface-recessed px-3.5 py-2.5 font-mono text-xs leading-5 wrap-anywhere whitespace-pre-wrap"
    >
      {exported}
    </LongMessage>
  )
}
