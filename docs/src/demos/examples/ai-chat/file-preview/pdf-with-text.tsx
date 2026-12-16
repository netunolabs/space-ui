import {
  FilePreview,
  FilePreviewDocument,
  FilePreviewPage,
} from "@/components/ui/ai-chat/file-preview"

const plan = [
  {
    heading: "Budget",
    body: "$24,000 for the month: 60% on Meta Ads, 30% on TikTok Ads and 10% on creative tests.",
  },
  {
    heading: "Calendar",
    body: "Summer sale from January 5 to 18 and back-to-school campaign from the 25th on.",
  },
  {
    heading: "Goals",
    body: "Cost per purchase below $28 and 900 sales on the website by the end of the month.",
  },
]

export default function FilePreviewPdfWithText() {
  return (
    <div className="h-[380px] w-full max-w-md overflow-hidden rounded-xl border">
      <FilePreview
        name="january-media-plan.pdf"
        note="3 pages · 184 KB"
        copyText={plan
          .map((part) => `${part.heading}: ${part.body}`)
          .join("\n")}
        text={plan.map((part) => (
          <p key={part.heading}>
            <strong>{part.heading}.</strong> {part.body}
          </p>
        ))}
      >
        <FilePreviewDocument page={1} pageCount={3}>
          <FilePreviewPage>
            <p className="text-[15px] leading-5 font-semibold">
              Media plan · January 2027
            </p>
            <p className="text-paper-muted">Lumi Cosmetics</p>
            {plan.map((part) => (
              <p key={part.heading}>
                <span className="font-semibold">{part.heading}</span>
                <br />
                <span className="text-paper-muted">{part.body}</span>
              </p>
            ))}
          </FilePreviewPage>
        </FilePreviewDocument>
      </FilePreview>
    </div>
  )
}
