import { IconFileSpreadsheet } from "@tabler/icons-react"

import { formatCount } from "@/components/ui/ai-chat/chat-format"
import {
  createNotices,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { Button } from "@/components/ui/button"

const reportNotices = createNotices()

const buildSheet = () =>
  new Promise<number>((resolve) => window.setTimeout(() => resolve(48), 2500))

export default function ToastExportReport() {
  const exportReport = () => {
    reportNotices.promise(buildSheet, {
      loading: {
        title: "Exportando o relatório de novembro…",
        description: "Leva alguns segundos. Pode seguir na conversa.",
      },
      success: (rows) => ({
        title: "Relatório exportado",
        description: `${formatCount(rows, "linha", "linhas")} · Kit Natal, 1 a 30 nov`,
      }),
      error: {
        title: "Não deu para exportar o relatório",
        description: "O Meta Ads não respondeu. Nada se perdeu.",
        action: { label: "Tentar de novo", onAction: exportReport },
      },
    })
  }

  return (
    <div className="flex w-full max-w-xl items-center gap-3 rounded-xl bg-background py-2.5 pr-2.5 pl-4 ring-1 ring-border">
      <div className="grid min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Desempenho de novembro</p>
        <p className="truncate text-xs text-muted-foreground">
          Meta Ads e Instagram · 30 dias
        </p>
      </div>
      <Button variant="raised" size="compact" onClick={exportReport}>
        <IconFileSpreadsheet aria-hidden="true" />
        Exportar planilha
      </Button>
      <QuickNotices toaster={reportNotices} />
    </div>
  )
}
