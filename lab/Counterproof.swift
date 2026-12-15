import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

enum ProofError: Error { case noImage, noFrame, png }
@main
struct Proof {
    static func main() async throws {
        let args = Array(CommandLine.arguments.dropFirst())
        let frame: Int64 = Int64(args[0])!
        for item in args.dropFirst() {
            let path = URL(fileURLWithPath: item)
            let asset = AVURLAsset(url:path)
            let generator = AVAssetImageGenerator(asset:asset)
            generator.appliesPreferredTrackTransform = true
            generator.requestedTimeToleranceAfter = .zero
            generator.requestedTimeToleranceBefore = .zero
            let (image, at) = try await generator.image(at: CMTime(value:frame,timescale:24))
            let color = CGColorSpace(name:CGColorSpace.sRGB)!
            let w=image.width, h=image.height
            let bitmap = CGBitmapInfo.byteOrder32Big.rawValue | CGImageAlphaInfo.premultipliedLast.rawValue
            guard let context=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:color,bitmapInfo:bitmap) else{ throw ProofError.noFrame }
            context.draw(image,in:CGRect(x:0,y:0,width:w,height:h))
            guard let out=context.makeImage() else{ throw ProofError.noImage }
            let base=path.deletingPathExtension().lastPathComponent
            let target=URL(fileURLWithPath:"proof/av-"+base+"-"+String(frame)+".png")
            guard let png=CGImageDestinationCreateWithURL(target as CFURL,UTType.png.identifier as CFString,1,nil) else{throw ProofError.png}
            CGImageDestinationAddImage(png,out,nil)
            guard CGImageDestinationFinalize(png) else{throw ProofError.png}
            print(base, at.seconds, String(describing:image.colorSpace?.name),w,h)
        }
    }
}
