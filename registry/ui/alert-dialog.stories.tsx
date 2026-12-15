import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  ConfirmDialog,
  confirm,
} from "./alert-dialog"
import { Button, buttonVariants } from "./button"

const meta = {
  title: "Componentes/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const Default: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger
        className={buttonVariants({ variant: "destructive" })}
      >
        Excluir campanha
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir “Verão 2027”?</AlertDialogTitle>
          <AlertDialogDescription>
            Os 12 anúncios da campanha param de veicular e o histórico de
            resultados é apagado. Não dá para desfazer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

/* A resposta que concorda roda uma Promise: o diálogo espera e o botão pende. */
export const AsyncAction: Story = {
  render: function Render() {
    const [status, setStatus] = React.useState("Campanha ativa")
    return (
      <div className="flex flex-col items-center gap-3">
        <AlertDialog
          onOpenChange={(open, details) => {
            if (!open && details.returnValue === "confirm") {
              setStatus("Campanha excluída")
            }
          }}
        >
          <AlertDialogTrigger
            className={buttonVariants({ variant: "destructive" })}
          >
            Excluir campanha
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir “Verão 2027”?</AlertDialogTitle>
              <AlertDialogDescription>
                Leva alguns segundos para tirar os anúncios do ar.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                action={() => wait(1500)}
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
}

/*
  `confirm()` de qualquer lugar, sem marcação de diálogo. O `<ConfirmDialog />`
  (montado uma vez no app) dá o visual da marca.
*/
export const ConfirmFromAnywhere: Story = {
  render: function Render() {
    const [log, setLog] = React.useState("—")
    return (
      <div className="flex flex-col items-center gap-3">
        <Button
          variant="outline"
          onClick={async () => {
            const sim = await confirm({
              title: "Descartar o rascunho?",
              description: "O texto e as imagens do post serão perdidos.",
              confirmLabel: "Descartar",
              cancelLabel: "Continuar editando",
            })
            setLog(sim ? "Rascunho descartado" : "Rascunho mantido")
          }}
        >
          Descartar rascunho
        </Button>
        <p className="text-sm text-muted-foreground">{log}</p>
        <ConfirmDialog />
      </div>
    )
  },
}
