import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers
// usage: cutout <in> <out.png>  : lifts the foreground subjects onto transparency
let a = CommandLine.arguments
let input = CIImage(contentsOf: URL(fileURLWithPath: a[1]), options: [.applyOrientationProperty: true])!
let handler = VNImageRequestHandler(ciImage: input, options: [:])
let req = VNGenerateForegroundInstanceMaskRequest()
do {
    try handler.perform([req])
    guard let r = req.results?.first else { print("no subject"); exit(2) }
    let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: true)
    let out = CIImage(cvPixelBuffer: buf)
    let ctx = CIContext()
    try ctx.writePNGRepresentation(of: out, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    print("ok", r.allInstances.count, Int(out.extent.width), Int(out.extent.height))
} catch { print("error", error); exit(1) }
