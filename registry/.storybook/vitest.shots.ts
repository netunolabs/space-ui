import { afterEach } from "vitest"
import { page } from "vitest/browser"

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

function ends(animation: Animation) {
  const end = animation.effect?.getComputedTiming().endTime
  return Number.isFinite(end) && animation.playbackRate !== 0
}

// Finishes the finite animations still running (entrance, transition) without restarting any; infinite ones stay where they are.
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

// `parameters: { shots: { settle: false } }` captures the frame the story stopped at. addon-vitest puts the story in the context, untyped.
function settles(context: object) {
  const { story } = context as { story?: { parameters: ShotParameters } }
  if (!story)
    throw new Error("addon-vitest did not put the story in the context.")
  return story.parameters.shots?.settle !== false
}

// The setup runs again for each file: the map only catches a slug repeated in one file; the file path in the name tells the others apart.
const owners = new Map<string, string>()

// With STORY_SHOTS=<name>, each tested story becomes one screenshot per theme in registry/.story-shots/<name>/<story folder>.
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
    throw new Error(`Two stories write the same screenshot: ${path}`)
  owners.set(path, context.task.id)
  await page.screenshot({ path, element: document.body })
})
