import { afterEach } from "vitest"
import { page } from "vitest/browser"

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

function ends(animation: Animation) {
  const end = animation.effect?.getComputedTiming().endTime
  return Number.isFinite(end) && animation.playbackRate !== 0
}

// Leva ao fim as animações finitas que ainda correm (entrada, transição), sem reiniciar nenhuma; as infinitas ficam onde estão.
async function settleAnimations() {
  for (let pass = 0; pass < 3; pass++) {
    const running = document
      .getAnimations()
      .filter((animation) => animation.playState !== "finished")
      .filter(ends)
    if (running.length === 0) return
    for (const animation of running) animation.finish()
    await nextFrame()
  }
}

type ShotParameters = { shots?: { settle?: boolean } }

// `parameters: { shots: { settle: false } }` captura o quadro em que a story parou. O addon-vitest põe a story no contexto, sem tipo.
function settles(context: object) {
  const { story } = context as { story?: { parameters: ShotParameters } }
  if (!story) throw new Error("O addon-vitest não pôs a story no contexto.")
  return story.parameters.shots?.settle !== false
}

// O setup roda de novo a cada arquivo: o mapa só pega o slug repetido no mesmo arquivo, e o caminho do arquivo no nome separa os demais.
const owners = new Map<string, string>()

// Com STORY_SHOTS=<nome>, cada story testada vira uma captura por tema em registry/.story-shots/<nome>/<pasta da story>.
afterEach(async (context) => {
  const folder = import.meta.env.STORY_SHOTS
  if (!folder) return
  if (settles(context)) await settleAnimations()
  await nextFrame()
  const file = context.task.file.name.replace(/\.stories\.tsx$/, "")
  const story = context.task.name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()
  const path = `${import.meta.env.STORY_SHOTS_DIR}/${folder}/${file}--${story}--${import.meta.env.STORY_THEME}.png`
  const owner = owners.get(path)
  if (owner && owner !== context.task.id)
    throw new Error(`Duas stories gravam a mesma captura: ${path}`)
  owners.set(path, context.task.id)
  await page.screenshot({ path, element: document.body })
})
