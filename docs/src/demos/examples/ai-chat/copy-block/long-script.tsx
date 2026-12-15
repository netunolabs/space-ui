import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const script = `Reels: unboxing do Kit Natal (30 s)

Cena 1 · 0 a 3 s
Mãos abrindo a caixa vermelha em cima da mesa de madeira.
Texto na tela: "Abre comigo?"
Som: papel de seda sendo desdobrado.

Cena 2 · 3 a 8 s
Close no sérum saindo da caixa, com a luz da janela batendo no vidro.
Texto na tela: "Sérum facial com vitamina C"

Cena 3 · 8 a 13 s
O hidratante e a necessaire bordada lado a lado.
Texto na tela: "Hidratante + necessaire bordada"

Cena 4 · 13 a 20 s
Uma gota do sérum nas costas da mão, espalhada devagar.
Narração: "Leve, cheiroso e pronto para presentear."

Cena 5 · 20 a 26 s
A caixa fechada de novo, com o laço, entregue a outra pessoa.
Texto na tela: "Chega em até 2 dias úteis"

Cena 6 · 26 a 30 s
Logo da Lumi sobre fundo creme.
Texto na tela: "Kit Natal Lumi · R$ 149"
Chamada: "Link na bio"`

export default function CopyBlockLongScript() {
  return (
    <AgentMessage agentName="Diretor de criação" className="w-full max-w-xl">
      <p>O roteiro do Reels de unboxing, cena a cena:</p>
      <CopyBlock label="Roteiro" text={script} announcement="Roteiro copiado" />
    </AgentMessage>
  )
}
