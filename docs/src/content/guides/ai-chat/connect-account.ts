import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "choose-account",
      title: "Several accounts to choose from",
      description:
        "`ConnectAccountPicker` goes in the children, controlled by `value` and `onValueChange`. The action reads the choice, and the row that replaces the card shows it through `account`. `dismissLabel={null}` drops Agora não, since one of the accounts has to be picked.",
    },
    {
      id: "missing-permission",
      title: "A missing permission",
      description:
        "`ConnectAccountPermissions` marks each scope with `state`: `granted` gets a check, `missing` an amber X. Dar permissão waits on the platform with `waitingLabel`, then the card becomes the connected row; Agora não leaves the `dismissedLabel` row instead.",
    },
    {
      id: "api-token",
      title: "A platform with an API token",
      description:
        "For a platform without a login window, `ConnectAccountToken` takes the token in a hidden field. `actionDisabled` keeps Salvar token off while the field is empty, and `description` says why. The app checks the token and goes back to `idle` with the reason in `description` when it fails. Here any token that starts with `rd_` followed by at least 16 letters or digits passes.",
    },
    {
      id: "blocking-banner",
      title: "When the agent can't work without it",
      description:
        "`ConnectAccountBanner` sits above the composer while the account is missing. Its button and the card's call the same function, and the banner leaves once the status is `connected`.",
    },
  ],
  api: [
    {
      component: "ConnectAccount",
      description:
        "A card in the conversation that asks for access to a platform. Connected or dismissed, it becomes one quiet row. It also takes the attributes of a `div`.",
      props: [
        {
          name: "platform",
          type: '{ name: string; icon: Icon; brand?: "meta" | "instagram" }',
          required: true,
          description:
            "The platform. `name` goes into the rows and the announcements, `icon` is the 20px glyph, and `brand` paints that glyph in the brand's color.",
        },
        {
          name: "status",
          type: '"idle" | "connecting" | "connected" | "dismissed"',
          default: '"idle"',
          description:
            "Where the connection is. Your app sets it from `onAction`, `onDismiss` and the platform's answer.",
          values: [
            {
              name: "idle",
              description:
                "The card with its buttons, waiting for the person. Also where to go back when the platform's window closes without connecting.",
            },
            {
              name: "connecting",
              description:
                "The platform's window is open: the buttons stop, `waitingLabel` shows next to them and the card is `aria-busy`.",
            },
            {
              name: "connected",
              description:
                'The card becomes a row, such as "Meta Ads conectado · Lumi Cosméticos".',
            },
            {
              name: "dismissed",
              description:
                "The person went on without the account; the card becomes the `dismissedLabel` row.",
            },
          ],
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description:
            'What the agent needs, such as "Preciso acessar o Meta Ads para ver suas campanhas".',
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            "The line under the title: what the access is for, or why the last try failed.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Goes between the description and the buttons: `ConnectAccountPermissions`, `ConnectAccountPicker` or `ConnectAccountToken`.",
        },
        {
          name: "actionLabel",
          type: "string",
          required: true,
          description:
            'The main button, such as "Conectar Meta Ads", "Reconectar" or "Usar esta conta".',
        },
        {
          name: "actionIcon",
          type: "Icon",
          description: "A Tabler icon before the label of the main button.",
        },
        {
          name: "onAction",
          type: "() => void",
          description:
            "The main button was pressed. Open the platform's window and set `status` to `connecting`.",
        },
        {
          name: "actionHref",
          type: "string",
          description:
            "Turns the main button into a link that opens in a new tab, for when the browser blocked the platform's popup. While `connecting`, the link stays in the Tab order but does not navigate.",
        },
        {
          name: "actionDisabled",
          type: "boolean",
          default: "false",
          description:
            "Turns the main button off while something is missing, such as an empty token field. It stays in the Tab order with `aria-disabled`, and with `actionHref` the link does not navigate. Say what is missing in `title` or `description`.",
        },
        {
          name: "dismissLabel",
          type: "string | null",
          default: '"Agora não"',
          description:
            "The second button. `null` removes it, for a request the agent cannot go on without.",
        },
        {
          name: "onDismiss",
          type: "() => void",
          description:
            "The second button was pressed. Usually sets `status` to `dismissed`.",
        },
        {
          name: "waitingLabel",
          type: "string",
          description:
            'Shown next to the buttons while `connecting` and announced, such as "Aguardando o Facebook…".',
        },
        {
          name: "account",
          type: "string",
          description:
            "The account that was connected, after the platform's name in the connected row.",
        },
        {
          name: "announcement",
          type: "string",
          description:
            'What screen readers hear on connecting. Without it, "Meta Ads conectado."',
        },
        {
          name: "dismissedLabel",
          type: "ReactNode",
          description:
            'The row after Agora não. Without it, "Seguindo sem o Meta Ads".',
        },
      ],
    },
    {
      component: "ConnectAccountPermissions",
      description:
        "The list of what the agent will be able to do. It also takes the attributes of a `ul`.",
      props: [
        {
          name: "items",
          type: '{ label: string; state?: "granted" | "missing"; note?: string }[]',
          required: true,
          description:
            'Each permission. `note` follows the label in a fainter ink, such as "já tem".',
        },
      ],
    },
    {
      component: "ConnectAccountPicker",
      description:
        "A radio group of accounts, for a login with several. Each row is the kit's `RadioOption` in the `neutral` look, in a compact 28px row.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'Names the group for screen readers, such as "Contas de anúncios".',
        },
        {
          name: "options",
          type: "{ value: string; label: string; detail?: string }[]",
          required: true,
          description:
            'The accounts. `detail` sits at the end of the row, such as "3 campanhas ativas".',
        },
        {
          name: "value",
          type: "string | null",
          description: "The chosen account. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          description: "The account chosen at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: string | null) => void",
          description: "Runs when the person picks another account.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the group.",
        },
      ],
    },
    {
      component: "ConnectAccountToken",
      description:
        "A hidden field for an API token, with a button that shows it. It also takes the props of the ui-sdk `PasswordInput`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: 'Names the field, such as "Token da API".',
        },
        {
          name: "value",
          type: "string",
          description: "The token. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string",
          description: "The token it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: string, details) => void",
          description: "Runs when the person types or pastes.",
        },
        {
          name: "revealLabel",
          type: "string",
          default: '"Mostrar token"',
          description:
            "The name of the button that shows the token. It stays the same; `aria-pressed` says whether the token is shown.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the field's frame.",
        },
      ],
    },
    {
      component: "ConnectAccountBanner",
      description:
        "A strip above the composer for when the agent cannot work without the account. It also takes the attributes of a `section`.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description:
            'The message, such as "Conecte o Instagram para usar o Community manager".',
        },
        {
          name: "actionLabel",
          type: "string",
          default: '"Conectar"',
          description: "The label of its button.",
        },
        {
          name: "onAction",
          type: "() => void",
          description: "Its button was pressed.",
        },
      ],
    },
  ],
  accessibility: [
    "While `connecting`, the card body is `aria-busy` and both buttons stay in the Tab order with `aria-disabled`, so focus does not drop to the page.",
    'Changes of `status` are announced in a polite live region: `waitingLabel` on connecting, `announcement` on connected and "Seguindo sem o …" on dismissed.',
    "Connected or dismissed, focus moves to the row that replaces the card. When the platform's window closes and `status` goes from `connecting` back to `idle`, focus returns to the card.",
    "With `actionDisabled`, the main button stays in the Tab order with `aria-disabled`; the card's `title` or `description` should say what is missing, since the button alone cannot.",
    'With `actionHref`, the action is a link, and screen readers hear "(abre numa aba nova)" after its label.',
    'In `ConnectAccountPermissions` the icons are hidden; a permission with `state` and no `note` adds a hidden "(já tem)" or "(falta)", so the difference is not only color.',
    "`ConnectAccountPicker` is a radio group named by `label`: the arrow keys change the account, and Tab enters and leaves it in one stop.",
    '`ConnectAccountBanner` is a region named "Conta necessária". The token field of `ConnectAccountToken` is named by `label`, and its show button keeps its name while `aria-pressed` changes.',
  ],
}
