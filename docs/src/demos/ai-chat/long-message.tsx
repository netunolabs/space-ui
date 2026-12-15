import { LongMessage } from "@/components/ui/ai-chat/long-message"

const briefing = `Briefing: campanha de Natal 2026, Lumi Cosméticos

Objetivo
Vender 1.200 Kits Natal entre 1 e 24 de dezembro.
Meta de faturamento: R$ 178.800,00.

Produto
Kit Natal Lumi: sérum facial, hidratante e necessaire bordada.
Preço: R$ 149,00. Frete grátis acima de R$ 150,00 até 20/12.
Brinde para as primeiras 500 compras: mini protetor labial.

Público
Mulheres de 25 a 44 anos, capitais do Sudeste e do Sul.
Quem comprou na Lumi nos últimos 12 meses.
Quem segue perfis de skincare e de presentes.

Tom
Leve e acolhedor, sem exagero de emoji.
Falar de cuidado e de presente, não de desconto.
Evitar “imperdível” e “corre”.

Canais
Instagram: feed, Reels e stories.
Meta Ads: campanha de conversão com catálogo.
TikTok: dois vídeos de unboxing com criadoras.

Calendário
1 a 7 dez: aquecimento e bastidores da produção.
8 a 15 dez: lançamento do kit e depoimentos.
16 a 20 dez: frete grátis e prazo de entrega.
21 a 24 dez: última chamada e retirada na loja.

Orçamento
Meta Ads: R$ 12.000,00 no mês.
TikTok: R$ 3.500,00 para as criadoras.
Reserva: R$ 1.500,00 para impulsionar o que funcionar.

Peças
3 carrosséis, 6 Reels, 12 stories e 4 anúncios.
Fotos do kit na pasta Natal 2026 do banco da marca.
Tudo passa pela Marina antes de publicar.`

export default function LongMessageDemo() {
  return (
    <LongMessage
      side="end"
      className="w-full max-w-xl"
      bodyClassName="ml-auto max-w-[85%] rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] whitespace-pre-wrap"
    >
      {briefing}
    </LongMessage>
  )
}
