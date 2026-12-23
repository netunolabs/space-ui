import { paintings } from "~/content/scenery"

export function PaintingCredits() {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      Paintings in the public domain:{" "}
      {paintings.map((painting, index) => (
        <span key={painting.id}>
          {index > 0 && ", "}
          <a
            href={painting.source}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground hover:underline"
          >
            {painting.title}
          </a>{" "}
          ({painting.author}, {painting.year})
        </span>
      ))}
      .
    </p>
  )
}
