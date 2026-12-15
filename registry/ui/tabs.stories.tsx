import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCalendar, IconChartBar, IconPhoto } from "@tabler/icons-react"
import * as React from "react"

import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs"

const meta = {
  title: "Componentes/Tabs",
  component: Tabs,
  tags: ["autodocs"],
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

const panel = "w-96 rounded-lg border p-4 text-sm"

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="posts">
      <TabsList aria-label="Campanha">
        <TabsTab value="posts">Posts</TabsTab>
        <TabsTab value="anuncios">Anúncios</TabsTab>
        <TabsTab value="relatorio">Relatório</TabsTab>
      </TabsList>
      <TabsPanel value="posts" className={panel}>
        12 posts agendados para esta semana.
      </TabsPanel>
      <TabsPanel value="anuncios" className={panel}>
        3 anúncios ativos, R$ 1.240 gastos.
      </TabsPanel>
      <TabsPanel value="relatorio" className={panel}>
        Alcance de 48 mil contas, +12% sobre o mês passado.
      </TabsPanel>
    </Tabs>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <Tabs defaultValue="calendario">
      <TabsList aria-label="Visão">
        <TabsTab value="calendario">
          <IconCalendar /> Calendário
        </TabsTab>
        <TabsTab value="midia">
          <IconPhoto /> Mídia
        </TabsTab>
        <TabsTab value="metricas">
          <IconChartBar /> Métricas
        </TabsTab>
      </TabsList>
      <TabsPanel value="calendario" className={panel}>
        Calendário editorial.
      </TabsPanel>
      <TabsPanel value="midia" className={panel}>
        Biblioteca de mídia.
      </TabsPanel>
      <TabsPanel value="metricas" className={panel}>
        Métricas da conta.
      </TabsPanel>
    </Tabs>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="geral" orientation="vertical">
      <TabsList aria-label="Configurações">
        <TabsTab value="geral">Geral</TabsTab>
        <TabsTab value="contas">Contas conectadas</TabsTab>
        <TabsTab value="cobranca">Cobrança</TabsTab>
      </TabsList>
      <TabsPanel value="geral" className={panel}>
        Nome do workspace e fuso horário.
      </TabsPanel>
      <TabsPanel value="contas" className={panel}>
        Instagram, Facebook e TikTok.
      </TabsPanel>
      <TabsPanel value="cobranca" className={panel}>
        Plano e notas fiscais.
      </TabsPanel>
    </Tabs>
  ),
}

export const DisabledTab: Story = {
  render: () => (
    <Tabs defaultValue="organico">
      <TabsList aria-label="Tipo">
        <TabsTab value="organico">Orgânico</TabsTab>
        <TabsTab value="pago" disabled>
          Pago (conecte o Meta Ads)
        </TabsTab>
      </TabsList>
      <TabsPanel value="organico" className={panel}>
        Posts orgânicos.
      </TabsPanel>
      <TabsPanel value="pago" className={panel}>
        Anúncios.
      </TabsPanel>
    </Tabs>
  ),
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState("rascunhos")
    return (
      <div className="flex flex-col gap-2">
        <Tabs value={value} onValueChange={(next) => next && setValue(next)}>
          <TabsList aria-label="Posts">
            <TabsTab value="rascunhos">Rascunhos</TabsTab>
            <TabsTab value="agendados">Agendados</TabsTab>
            <TabsTab value="publicados">Publicados</TabsTab>
          </TabsList>
          <TabsPanel value="rascunhos" className={panel}>
            4 rascunhos.
          </TabsPanel>
          <TabsPanel value="agendados" className={panel}>
            9 agendados.
          </TabsPanel>
          <TabsPanel value="publicados" className={panel}>
            31 publicados.
          </TabsPanel>
        </Tabs>
        <p className="text-sm text-muted-foreground">Aba: {value}</p>
      </div>
    )
  },
}
