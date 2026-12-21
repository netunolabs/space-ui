import type * as React from "react"

import type { FacePartValue, FaceRecipeOf } from "./face-recipe"

type PersonRecipe = FaceRecipeOf<"people">

type Head = {
  width: number
  height: number
  chin: number
  squareness: number
  top: number
  bottom: number
  left: number
  right: number
}

/* Half width, crown above the eye line, chin below it, and how square the jaw is. */
const HEADS: Record<
  FacePartValue<"people", "head">,
  readonly [number, number, number, number]
> = {
  oval: [16, 20, 20, 0.55],
  round: [17.5, 19, 17, 0.75],
  long: [15, 21, 22, 0.45],
  square: [17, 20, 18, 0.95],
}

const HEAD_Y = 43
const EYE_Y = HEAD_Y + 1.5
const LEFT_EYE = 43.4
const RIGHT_EYE = 56.6
const CURLS = Array.from({ length: 9 }, (_, i) => Math.PI * (1.05 + 0.1125 * i))

const round = (value: number) => Math.round(value * 100) / 100

const path = (parts: TemplateStringsArray, ...values: number[]) =>
  parts.reduce((out, part, i) => `${out}${round(values[i - 1])}${part}`)

function headOf(shape: PersonRecipe["head"]): Head {
  const [width, height, chin, squareness] = HEADS[shape]
  return {
    width,
    height,
    chin,
    squareness,
    top: HEAD_Y - height,
    bottom: HEAD_Y + chin,
    left: 50 - width,
    right: 50 + width,
  }
}

function headPath({ left: l, right: r, top, bottom: b, ...h }: Head) {
  const crown = top + h.height * 0.25
  const jaw = b - h.chin * h.squareness
  return path`M${l} ${HEAD_Y - 2}C${l} ${crown} ${50 - h.width * 0.6} ${top} 50 ${top}C${50 + h.width * 0.6} ${top} ${r} ${crown} ${r} ${HEAD_Y - 2}C${r} ${jaw} ${50 + h.width * 0.55} ${b} 50 ${b}C${50 - h.width * 0.55} ${b} ${l} ${jaw} ${l} ${HEAD_Y - 2}Z`
}

const cap = ({ left: l, right: r, top, width }: Head) =>
  path`M${l - 1.5} ${HEAD_Y + 1}C${l - 3} ${top - 5} ${r + 3} ${top - 6} ${r + 1.5} ${HEAD_Y}C${r - 1} ${top + 8} ${50 - width * 0.1} ${top + 9} ${l - 1.5} ${HEAD_Y + 1}Z`

const parted = ({ left: l, right: r, top, width }: Head) =>
  path`M${l - 1.5} ${HEAD_Y + 2}C${l - 3} ${top - 6} ${r + 3} ${top - 6} ${r + 1.5} ${HEAD_Y + 1}C${r - 1} ${top + 5} ${50 + width * 0.2} ${top + 4} ${50 - width * 0.15} ${top + 6}C${50 - width * 0.5} ${top + 9} ${l + 1} ${top + 13} ${l - 1.5} ${HEAD_Y + 2}Z`

const fringe = ({ left: l, right: r, top }: Head) =>
  path`M${l - 1.5} ${HEAD_Y + 3}C${l - 3} ${top - 6} ${r + 3} ${top - 6} ${r + 1.5} ${HEAD_Y + 3}C${r - 2} ${top + 11} ${l + 2} ${top + 11} ${l - 1.5} ${HEAD_Y + 3}Z`

/* The hair behind the head: its tips `spread` past the ears, `length` below the eye line, curving down by `sag`. */
const hanging = (head: Head, spread: number, length: number, sag: number) =>
  path`M${head.left - 4} ${HEAD_Y}C${head.left - 6} ${head.top - 7} ${head.right + 6} ${head.top - 7} ${head.right + 4} ${HEAD_Y}L${head.right + spread} ${HEAD_Y + length}Q50 ${HEAD_Y + length + sag} ${head.left - spread} ${HEAD_Y + length}Z`

const sides = ({ left: l, right: r }: Head) =>
  path`M${l - 0.5} ${HEAD_Y + 1}C${l - 1.5} ${HEAD_Y - 6} ${l + 1} ${HEAD_Y - 9} ${l + 3} ${HEAD_Y - 9}L${l + 3} ${HEAD_Y + 1}ZM${r + 0.5} ${HEAD_Y + 1}C${r + 1.5} ${HEAD_Y - 6} ${r - 1} ${HEAD_Y - 9} ${r - 3} ${HEAD_Y - 9}L${r - 3} ${HEAD_Y + 1}Z`

function Curls({ head }: { head: Head }) {
  return (
    <g className="hair">
      {CURLS.map((angle) => (
        <circle
          key={angle}
          cx={round(50 + (head.width + 1.5) * Math.cos(angle))}
          cy={round(HEAD_Y - 2 + (head.height + 2) * Math.sin(angle))}
          r={round(head.width * 0.36)}
        />
      ))}
    </g>
  )
}

type Hair = { back?: React.ReactNode; front: React.ReactNode }

function hairOf(hair: PersonRecipe["hair"], head: Head): Hair {
  switch (hair) {
    case "short":
      return { front: <path className="hair" d={cap(head)} /> }
    case "part":
      return { front: <path className="hair" d={parted(head)} /> }
    case "curly":
      return {
        front: (
          <>
            <path className="hair" d={cap(head)} />
            <Curls head={head} />
          </>
        ),
      }
    case "bun":
      return {
        back: <circle className="hair" cx={50} cy={head.top - 4} r={7} />,
        front: <path className="hair" d={parted(head)} />,
      }
    case "long":
      return {
        back: <path className="hair" d={hanging(head, 7, 30, 5)} />,
        front: <path className="hair" d={parted(head)} />,
      }
    case "bob":
      return {
        back: <path className="hair" d={hanging(head, 5, 16, 3)} />,
        front: <path className="hair" d={fringe(head)} />,
      }
    case "shaved":
      return { front: <path className="hair shaved" d={cap(head)} /> }
    case "bald":
      return { front: <path className="hair" d={sides(head)} /> }
    default:
      return hair satisfies never
  }
}

const COLLARS: Record<PersonRecipe["collar"], (b: number) => string> = {
  crew: (b) => path`M41 ${b + 10}Q50 ${b + 17} 59 ${b + 10}`,
  v: (b) => path`M41.5 ${b + 9}L50 ${b + 20}L58.5 ${b + 9}`,
  shirt: (b) =>
    path`M41 ${b + 8.5}L45.5 ${b + 19}L50 ${b + 12}L54.5 ${b + 19}L59 ${b + 8.5}`,
}

function Bust({
  head,
  collar,
}: {
  head: Head
  collar: PersonRecipe["collar"]
}) {
  const b = head.bottom
  return (
    <>
      <path
        className="shirt"
        d={path`M12 104C13 ${b + 18} 30 ${b + 9} 50 ${b + 9}C70 ${b + 9} 87 ${b + 18} 88 104Z`}
      />
      <path
        className="skin"
        d={path`M43.5 ${b - 6}L43.5 ${b + 10}Q50 ${b + 15} 56.5 ${b + 10}L56.5 ${b - 6}Z`}
      />
      <path className="line" d={COLLARS[collar](b)} />
      <ellipse
        className="skin"
        cx={head.left}
        cy={EYE_Y + 0.5}
        rx={3.2}
        ry={4.6}
      />
      <ellipse
        className="skin"
        cx={head.right}
        cy={EYE_Y + 0.5}
        rx={3.2}
        ry={4.6}
      />
      <path className="skin" d={headPath(head)} />
    </>
  )
}

function Beard({
  kind,
  head,
  mouth,
}: {
  kind: PersonRecipe["beard"]
  head: Head
  mouth: number
}) {
  const { left: l, right: r, bottom: b } = head
  if (kind === "full")
    return (
      <path
        className="hair"
        d={path`M${l + 0.5} ${HEAD_Y + 3}C${l + 1} ${b + 7} ${r - 1} ${b + 7} ${r - 0.5} ${HEAD_Y + 3}C${r - 3} ${mouth - 4} 56 ${mouth - 4.5} 50 ${mouth - 4.5}C44 ${mouth - 4.5} ${l + 3} ${mouth - 4} ${l + 0.5} ${HEAD_Y + 3}Z`}
      />
    )
  if (kind === "mustache")
    return (
      <path
        className="hair"
        d={path`M44.5 ${mouth - 2.2}Q50 ${mouth - 5.6} 55.5 ${mouth - 2.2}Q50 ${mouth - 1} 44.5 ${mouth - 2.2}Z`}
      />
    )
  return null
}

function Eyes({ small }: { small: boolean }) {
  const rx = small ? 2.2 : 1.6
  const ry = small ? 2.6 : 2
  return (
    <>
      <g className="eyes-open">
        <ellipse
          className="ink move"
          cx={LEFT_EYE}
          cy={EYE_Y}
          rx={rx}
          ry={ry}
        />
        <ellipse
          className="ink move"
          cx={RIGHT_EYE}
          cy={EYE_Y}
          rx={rx}
          ry={ry}
        />
      </g>
      <path className="line eyes-closed" d="M41 44.5h4.8M54.2 44.5h4.8" />
      <path
        className="line eyes-happy"
        d="M41 45.5q2.4 -3 4.8 0M54.2 45.5q2.4 -3 4.8 0"
      />
    </>
  )
}

function BrowsAndNose() {
  return (
    <>
      <g className="brows">
        <path className="line move brow-left" d="M40 38.3q3.4 -1.6 6.4 -.2" />
        <path className="line move brow-right" d="M53.6 38.1q3 -1.4 6.4 .2" />
      </g>
      <path className="line" d="M50.6 46q-2.4 5 .8 5.6" />
    </>
  )
}

function Cheeks({ mouth }: { mouth: number }) {
  return (
    <>
      <circle
        className="cheek"
        cx={LEFT_EYE - 2}
        cy={round(mouth - 3.8)}
        r={2.6}
      />
      <circle
        className="cheek"
        cx={RIGHT_EYE + 2}
        cy={round(mouth - 3.8)}
        r={2.6}
      />
    </>
  )
}

function Mouth({ y }: { y: number }) {
  return (
    <>
      <path className="line mouth" d={path`M46.5 ${y}q3.5 1.2 7 0`} />
      <g className="mouth-open">
        <ellipse
          className="ink move"
          cx={50}
          cy={round(y + 0.6)}
          rx={2.6}
          ry={2.2}
        />
      </g>
      <path className="line smile" d={path`M45.5 ${y - 0.6}q4.5 4 9 0`} />
      <path className="line frown" d={path`M46.5 ${y + 1.2}q3.5 -2 7 0`} />
    </>
  )
}

function Glasses({
  kind,
  head,
}: {
  kind: PersonRecipe["glasses"]
  head: Head
}) {
  if (kind === "round")
    return (
      <g className="line glasses">
        <circle cx={LEFT_EYE} cy={EYE_Y} r={5} />
        <circle cx={RIGHT_EYE} cy={EYE_Y} r={5} />
        <path
          d={path`M48.4 ${EYE_Y}H51.6M${head.left + 0.5} ${EYE_Y - 1}L38.4 ${EYE_Y - 0.4}M${head.right - 0.5} ${EYE_Y - 1}L61.6 ${EYE_Y - 0.4}`}
        />
      </g>
    )
  if (kind === "square")
    return (
      <g className="line glasses">
        <rect x={38} y={EYE_Y - 4} width={10.8} height={8} rx={2} />
        <rect x={51.2} y={EYE_Y - 4} width={10.8} height={8} rx={2} />
        <path d={path`M48.8 ${EYE_Y - 1}H51.2`} />
      </g>
    )
  return null
}

const shirtColor = (shirt: PersonRecipe["shirt"]) =>
  shirt === "sun" || shirt === "coral"
    ? `var(--face-${shirt})`
    : `var(--${shirt})`

/* The bust in the 100×100 box. `small` thickens the lines and drops the brows, the nose and the cheeks. */
function PersonDrawing({
  recipe,
  small,
}: {
  recipe: PersonRecipe
  small: boolean
}) {
  const head = headOf(recipe.head)
  const mouth = head.bottom - 6.5
  const hair = hairOf(recipe.hair, head)
  const style = {
    "--person-stroke": small ? 3.6 : 2.1,
    "--person-skin": `var(--face-skin-${recipe.skin})`,
    "--person-hair": recipe.grey ? "var(--face-hair-grey)" : "var(--face-hair)",
    "--person-shirt": shirtColor(recipe.shirt),
  } as React.CSSProperties
  return (
    <g
      className={recipe.beard === "full" ? "bearded" : undefined}
      style={style}
    >
      {hair.back}
      <Bust head={head} collar={recipe.collar} />
      {recipe.cheeks && !small && <Cheeks mouth={mouth} />}
      <Beard kind={recipe.beard} head={head} mouth={mouth} />
      {hair.front}
      <Eyes small={small} />
      {!small && <BrowsAndNose />}
      <Mouth y={mouth} />
      <Glasses kind={recipe.glasses} head={head} />
    </g>
  )
}

export { PersonDrawing }
