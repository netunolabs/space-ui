import { defineText } from "@/components/ui/kit-text"

const imageViewerText = defineText({
  title: "Conversation images",
  close: "Close",
  download: "Download",
  fit: "Fit to screen",
  previous: "Previous image",
  next: "Next image",
  arrowsHint: "The arrow keys switch items",
  zoomHint: "+ and - change the zoom and 0 fits to the screen",
  image: (index: number, count: number) => `Image ${index} of ${count}`,
  video: (index: number, count: number) => `Video ${index} of ${count}`,
  loading: "Loading image",
  unavailable: "Image unavailable",
  play: "Play video",
  pause: "Pause video",
  mute: "Mute",
  unmute: "Unmute",
  position: "Video position",
  fullScreen: "Full screen",
})

export { imageViewerText }
