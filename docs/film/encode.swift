// Joins the frames into an H.264 mp4: swift docs/film/encode.swift <folder> <output.mp4> <fps> <kbps>
import AVFoundation
import CoreGraphics
import ImageIO

func fail(_ message: String) -> Never {
  FileHandle.standardError.write(Data("\(message)\n".utf8))
  exit(1)
}

let args = CommandLine.arguments
guard args.count == 5, let fps = Int32(args[3]), let kbps = Int(args[4]) else {
  fail("usage: encode <folder> <output.mp4> <fps> <kbps>")
}
let folder = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])
let bitrate = kbps * 1000
let dissolve = Int(fps) * 6 / 10
let width = 1920
let height = 1080

let frames = try FileManager.default
  .contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)
  .filter { $0.pathExtension == "jpg" }
  .sorted { $0.lastPathComponent < $1.lastPathComponent }
guard !frames.isEmpty else { fail("no frames in \(folder.path)") }

try? FileManager.default.removeItem(at: output)
let writer = try AVAssetWriter(outputURL: output, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let color: [String: Any] = [
  AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
  AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
  AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
]
let input = AVAssetWriterInput(
  mediaType: .video,
  outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: color,
    AVVideoCompressionPropertiesKey: [
      AVVideoAverageBitRateKey: bitrate,
      AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
      AVVideoH264EntropyModeKey: AVVideoH264EntropyModeCABAC,
      AVVideoMaxKeyFrameIntervalDurationKey: 4,
      AVVideoExpectedSourceFrameRateKey: fps,
      AVVideoAllowFrameReorderingKey: true,
    ],
  ])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
  assetWriterInput: input,
  sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height,
  ])
writer.add(input)
guard writer.startWriting() else { fail("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)

// The browser shows BT.709 without converting the curve: in sRGB, the green matches the page.
let space = CGColorSpace(name: CGColorSpace.sRGB)!
let layout = CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue

func load(_ url: URL) -> CGImage {
  guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
  else { fail("cannot read \(url.lastPathComponent)") }
  return image
}

// The end dissolves into the first frame: the video loops without a cut.
let opening = load(frames[0])
let bounds = CGRect(x: 0, y: 0, width: width, height: height)

for (index, frame) in frames.enumerated() {
  autoreleasepool {
    while !input.isReadyForMoreMediaData {
      if writer.status == .failed { fail("\(writer.error!)") }
      usleep(2000)
    }
    var buffer: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
    CVPixelBufferLockBaseAddress(buffer!, [])
    let context = CGContext(
      data: CVPixelBufferGetBaseAddress(buffer!), width: width, height: height,
      bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(buffer!),
      space: space, bitmapInfo: layout)!
    context.interpolationQuality = .high
    context.draw(load(frame), in: bounds)
    let left = frames.count - index
    if left <= dissolve {
      context.setAlpha(CGFloat(dissolve - left + 1) / CGFloat(dissolve))
      context.draw(opening, in: bounds)
    }
    CVPixelBufferUnlockBaseAddress(buffer!, [])
    adaptor.append(buffer!, withPresentationTime: CMTime(value: Int64(index), timescale: fps))
  }
}
input.markAsFinished()
let done = DispatchSemaphore(value: 0)
writer.finishWriting { done.signal() }
done.wait()
if writer.status != .completed { fail("\(writer.error!)") }
print("\(frames.count) frames in \(output.lastPathComponent)")
