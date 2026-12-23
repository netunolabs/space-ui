import {
  DetailPanel,
  DetailProfile,
  DetailSection,
} from "@/components/ui/ai-chat/detail-panel"
import { Button } from "@/components/ui/button"
import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { PlanetFace } from "@/components/ui/faces/planet-face"

export default function DetailPanelProfile() {
  return (
    <DetailPanel title="Profile" className="h-96 w-full max-w-xs border">
      <DetailProfile
        media={
          <PlanetFace
            recipe={rollFaceRecipe("planets", "Paid media", { look: "square" })}
            size={64}
          />
        }
        title="Paid media"
        detail="Agent · Marketing"
      >
        <Button size="sm" variant="outline" className="mt-3">
          Send a message
        </Button>
      </DetailProfile>
      <DetailSection title="What it does">
        <p>Watches the ads every hour and suggests where to move the budget.</p>
      </DetailSection>
    </DetailPanel>
  )
}
