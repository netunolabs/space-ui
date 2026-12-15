import type { Meta, StoryObj } from "@storybook/react-vite"
import { type AgentStep, createAgent } from "@ui-sdk/react/agent"
import * as React from "react"
import { ConfirmDialog, confirm } from "./alert-dialog"
import { Button } from "./button"
import {
  DatePicker,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "./date-picker"
import { Field, FieldDescription, FieldLabel } from "./field"
import { Input } from "./input"
import { PlatformPicker, PlatformPickerItem } from "./platform-picker"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { Switch } from "./switch"

// O agente lê os componentes pelo nome visível e age pela API deles; `data-agent-confirm` pede a pessoa antes.

type Bridge = ReturnType<typeof createAgent>

let bridge: Bridge | undefined
function getBridge() {
  bridge ??= createAgent({
    allow: (step) =>
      step.confirm
        ? confirm({
            title: "O agente quer continuar",
            description: step.confirm,
            confirmLabel: "Permitir",
            cancelLabel: "Recusar",
          })
        : true,
  })
  return bridge
}

/* O plano que um LLM devolveria para "monte a campanha de Black Friday". */
const plano: AgentStep[] = [
  { ref: "Nome da campanha", action: "setValue", args: ["Black Friday 2026"] },
  { ref: "Objetivo", action: "setValue", args: ["Conversões"] },
  { ref: "Orçamento diário", action: "setValue", args: ["80"] },
  { ref: "Redes", action: "setValue", args: [["instagram", "tiktok"]] },
  { ref: "Início", action: "setValue", args: ["2026-11-27"] },
  { ref: "Pedir aprovação", action: "setChecked", args: [false] },
  { ref: "Publicar campanha", action: "press" },
]

const redes = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
]

function TelaDaCampanha({ onLog }: { onLog: (linha: string) => void }) {
  const [enviado, setEnviado] = React.useState<string | null>(null)
  return (
    <form
      className="flex w-96 flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        setEnviado(
          [...new FormData(event.currentTarget)]
            .map(([nome, valor]) => `${nome}=${valor}`)
            .join("\n"),
        )
      }}
    >
      <Field name="nome">
        <FieldLabel>Nome da campanha</FieldLabel>
        <Input
          placeholder="Black Friday 2026"
          onValueChange={(valor, details) =>
            onLog(`nome ← "${valor}" (source: ${details.source})`)
          }
        />
      </Field>
      <Field name="objetivo">
        <FieldLabel>Objetivo</FieldLabel>
        <Select placeholder="Escolha um objetivo">
          <SelectTrigger className="w-full" />
          <SelectContent>
            <SelectItem value="alcance">Alcance</SelectItem>
            <SelectItem value="trafego">Tráfego</SelectItem>
            <SelectItem value="conversoes">Conversões</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field name="orcamento">
        <FieldLabel>Orçamento diário (R$)</FieldLabel>
        <Input type="number" min={6} defaultValue="50" />
      </Field>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium" id="redes-label">
          Redes
        </span>
        <PlatformPicker name="redes" aria-labelledby="redes-label">
          {redes.map((rede) => (
            <PlatformPickerItem key={rede.value} value={rede.value}>
              {rede.label}
            </PlatformPickerItem>
          ))}
        </PlatformPicker>
      </div>
      <div className="flex flex-col gap-2">
        <DatePicker name="inicio" defaultValue="2026-11-20">
          <DatePickerField>
            <DatePickerInput aria-label="Início" />
            <DatePickerTrigger />
          </DatePickerField>
        </DatePicker>
      </div>
      <Field name="aprovacao">
        <Switch defaultChecked value="sim" />
        <FieldLabel>Pedir aprovação antes de publicar</FieldLabel>
        <FieldDescription>O agente prepara e espera o seu ok.</FieldDescription>
      </Field>
      <Button
        type="submit"
        data-agent-confirm="Publica a campanha e começa a gastar o orçamento."
      >
        Publicar campanha
      </Button>
      {enviado && (
        <pre className="rounded-lg bg-muted p-3 text-xs">{enviado}</pre>
      )}
    </form>
  )
}

function PainelDoAgente({ log }: { log: string[] }) {
  const [saida, setSaida] = React.useState("")
  return (
    <div className="flex w-[28rem] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            setSaida(JSON.stringify(getBridge().snapshot(), null, 2))
          }
        >
          Ler a tela (snapshot)
        </Button>
        <Button
          onClick={async () => {
            const resultado = await getBridge().act({ steps: plano })
            setSaida(JSON.stringify(resultado, null, 2))
          }}
        >
          Rodar o plano do agente
        </Button>
      </div>
      <pre
        data-testid="saida-do-agente"
        className="max-h-[28rem] overflow-auto rounded-lg bg-muted p-3 text-xs"
      >
        {saida || "A saída do agente aparece aqui."}
      </pre>
      {log.length > 0 && (
        <pre className="rounded-lg border p-3 text-xs">{log.join("\n")}</pre>
      )}
    </div>
  )
}

function PonteDeAgentes() {
  const [log, setLog] = React.useState<string[]>([])
  React.useEffect(() => {
    getBridge()
  }, [])
  return (
    <div className="flex flex-wrap items-start gap-10">
      <TelaDaCampanha onLog={(linha) => setLog((l) => [...l, linha])} />
      {/* O painel fica fora da ponte: o agente não deve ler os próprios botões. */}
      <div data-agent-hidden>
        <PainelDoAgente log={log} />
      </div>
      <ConfirmDialog />
    </div>
  )
}

const meta = {
  title: "Agentes/Ponte de agentes",
  component: PonteDeAgentes,
  parameters: { layout: "padded" },
} satisfies Meta<typeof PonteDeAgentes>

export default meta
type Story = StoryObj<typeof meta>

// "Ler a tela" mostra o que um LLM receberia; "Rodar o plano" para no último passo e pede permissão.
export const ConfigurarCampanha: Story = {}
