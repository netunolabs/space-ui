import {
  FilePreview,
  FilePreviewDocument,
  FilePreviewPage,
} from "@/components/ui/ai-chat/file-preview"

const plan = [
  {
    heading: "Verba",
    body: "R$ 24.000 no mês: 60% em Meta Ads, 30% em TikTok Ads e 10% em testes de criativo.",
  },
  {
    heading: "Calendário",
    body: "Liquidação de verão de 5 a 18 de janeiro e campanha de volta às aulas a partir do dia 25.",
  },
  {
    heading: "Metas",
    body: "Custo por compra abaixo de R$ 28 e 900 vendas no site até o fim do mês.",
  },
]

export default function FilePreviewPdfWithText() {
  return (
    <div className="h-[380px] w-full max-w-md overflow-hidden rounded-xl border">
      <FilePreview
        name="plano-de-midia-janeiro.pdf"
        note="3 páginas · 184 KB"
        copyText={plan
          .map((part) => `${part.heading}: ${part.body}`)
          .join("\n")}
        text={plan.map((part) => (
          <p key={part.heading}>
            <strong>{part.heading}.</strong> {part.body}
          </p>
        ))}
      >
        <FilePreviewDocument page={1} pageCount={3}>
          <FilePreviewPage>
            <p className="text-[15px] leading-5 font-semibold">
              Plano de mídia · janeiro de 2027
            </p>
            <p className="text-paper-muted">Lumi Cosméticos</p>
            {plan.map((part) => (
              <p key={part.heading}>
                <span className="font-semibold">{part.heading}</span>
                <br />
                <span className="text-paper-muted">{part.body}</span>
              </p>
            ))}
          </FilePreviewPage>
        </FilePreviewDocument>
      </FilePreview>
    </div>
  )
}
