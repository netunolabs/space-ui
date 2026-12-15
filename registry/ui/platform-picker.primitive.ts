import {
  type ChangeDetails,
  createChange,
  createRovingFocus,
  createSelection,
  definePrimitive,
} from "@ui-sdk/core"

/* Listbox horizontal de múltipla escolha (APG): setas, Home e End movem o foco
   sem escolher; Espaço e Enter alternam. */

type PlatformPickerReason = "item-press" | "list-navigation"

type PlatformPickerOptions = {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (
    value: string[],
    details: ChangeDetails<PlatformPickerReason>,
  ) => void
  disabled?: boolean
}

type PlatformPickerItemProps = { value: string; disabled?: boolean }

const platformPicker = definePrimitive({
  name: "platform-picker",
  options: {
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    disabled: "boolean",
  },
  controlled: ["value"],
  state: (options: PlatformPickerOptions) => ({
    value: options.value ?? options.defaultValue ?? ([] as string[]),
    focused: null as string | null,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    disabled: options.disabled ?? false,
  }),
  api: (context) => {
    const change = createChange(context)
    const unavailable = (key: string) =>
      context.store.get().disabled ||
      !!context.props<PlatformPickerItemProps>("item", key)?.disabled
    const roving = createRovingFocus<
      ReturnType<typeof context.store.get>,
      PlatformPickerItemProps
    >(context, {
      slot: "item",
      key: "focused",
      orientation: () => "horizontal",
      disabled: (item) => !!item.props.disabled,
    })
    const selection = createSelection(context, {
      key: "value",
      multiple: () => true,
      set: (value, details) => change("value", value, details),
      order: () => roving.items().map((item) => item.key),
      selectable: (key) => !unavailable(key),
    })

    return {
      roving,
      selection,
      toggle: (value: string, event?: Event) =>
        selection.toggle(value, { reason: "item-press", event }),
      setValue: (value: string[]) =>
        change("value", value, { reason: "item-press" }),
      keydown(event: KeyboardEvent, el: HTMLElement, key: string) {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault()
          selection.toggle(key, { reason: "item-press", event })
          return
        }
        if ((event.metaKey || event.ctrlKey) && event.key === "a") {
          event.preventDefault()
          selection.toggleAll({ reason: "list-navigation", event })
          return
        }
        const moved = roving.keydown(event, el)
        if (moved?.shift) {
          selection.extend(moved.key, {
            from: moved.from,
            reason: "list-navigation",
            event,
          })
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { value: string[]; disabled: boolean }>({
      role: "listbox",
      keys: { none: "Cada opção trata as próprias teclas." },
      state: (state) => ({ value: state.value, disabled: state.disabled }),
      attrs: (state) => ({
        "aria-multiselectable": "true",
        "aria-orientation": "horizontal",
        "aria-disabled": state.disabled ? "true" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
      }),
    }),
    item: slot<
      PlatformPickerItemProps,
      { selected: boolean; disabled: boolean }
    >({
      props: { value: "string", disabled: "boolean" },
      role: "option",
      focus: "roving",
      keys: ["ArrowLeft", "ArrowRight", "Home", "End", " ", "Enter"],
      state: (state, part) => ({
        selected: state.value.includes(part.key),
        disabled: state.disabled || !!part.props.disabled,
      }),
      attrs: (state, part) => {
        const selected = state.value.includes(part.key)
        const disabled = state.disabled || !!part.props.disabled
        return {
          "aria-selected": String(selected),
          "aria-disabled": disabled ? "true" : undefined,
          tabindex: part.api.roving.tabIndex(state, part),
          "data-selected": selected ? "" : undefined,
          "data-disabled": disabled ? "" : undefined,
          "data-value": part.key,
        }
      },
      press: ({ api, key }, event) => api.toggle(key, event),
      on: {
        keydown: (event, { el, api, key }) => {
          if (el) api.keydown(event, el, key)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
  agent: { actions: ["toggle", "setValue"] },
})

export {
  type PlatformPickerItemProps,
  type PlatformPickerOptions,
  platformPicker,
}
