import { ChatProse, ChatProseLink } from "@/components/ui/ai-chat/chat-prose"

export default function MessageMarkdownLinks() {
  return (
    <ChatProse className="w-full max-w-xl">
      <p>Antes de subir os anúncios, vale conferir:</p>
      <ul>
        <li>
          As regras de texto em imagem na{" "}
          <ChatProseLink href="https://www.facebook.com/business/help">
            Central de Ajuda da Meta
          </ChatProseLink>
          .
        </li>
        <li>
          O orçamento da campanha na{" "}
          <ChatProseLink href="#orcamento">aba Orçamento</ChatProseLink>.
        </li>
        <li>
          O guia de tom no{" "}
          <ChatProseLink
            href="https://example.com/marca/guia-de-tom"
            external={false}
          >
            perfil da marca
          </ChatProseLink>
          .
        </li>
        <li>
          Dúvidas sobre o boleto vão para o{" "}
          <ChatProseLink href="mailto:financeiro@example.com">
            financeiro
          </ChatProseLink>
          .
        </li>
      </ul>
    </ChatProse>
  )
}
