import { LongMessage } from "@/components/ui/ai-chat/long-message"

const products = ["Kit Natal", "Sérum C", "Hidratante", "Necessaire"]
const cities = ["Curitiba", "São Paulo", "Porto Alegre", "Belo Horizonte"]

const orders = Array.from({ length: 400 }, (_, index) => {
  const product = products[index % products.length]
  const city = cities[(index * 3) % cities.length]
  const day = String((index % 14) + 1).padStart(2, "0")
  return `${48_000 + index};${day}/12/2026;${product};${city};${index % 5 === 0 ? "troca" : "entregue"}`
})

const exported = ["pedido;data;produto;cidade;status", ...orders].join("\n")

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
