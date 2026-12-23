import { defineText } from "@/components/ui/kit-text"

const messageAttachmentsText = defineText({
  image: "Image",
  loading: "Loading image",
  unavailable: "Image unavailable",
  thumbLoading: (name: string) => `${name}, loading`,
  thumbUnavailable: (name: string) => `${name}, image unavailable`,
  /* `length` is the media clock, such as "0:42". */
  thumbVideo: (name: string, length: string) => `${name}, ${length} video`,
})

export { messageAttachmentsText }
