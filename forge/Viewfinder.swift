// Headless RealityKit regression check. No camera, microphone, GUI or AR session.
import RealityKit
import Metal
import ImageIO
import CoreImage
import Foundation
import UniformTypeIdentifiers
import simd

enum Trouble: Error {
    case noDevice, noBuffer, noPicture, noOutput, noAnimation
}
@main @MainActor
struct Viewfinder {
    typealias V = SIMD3<Float>
    static func inventory(_ e:Entity, depth:Int) -> Int {
        let count=e.availableAnimations.count
        if count > 0 || depth < 2 {
            print("Entity",String(repeating:".",count:depth),e.name,"animations",count,"children",e.children.count)
        }
        var k=0
        if let m=e.components[ModelComponent.self] { k=m.materials.count }
        for child in e.children { k+=inventory(child,depth:depth+1) }
        return k
    }
    static func expose(_ rr:RealityRenderer,_ out:RealityRenderer.CameraOutput) async throws {
        let _:Void = try await withCheckedThrowingContinuation { c in
            do { try rr.updateAndRender(deltaTime:1.0/60,cameraOutput:out,onComplete:{_ in c.resume()}) }
            catch { c.resume(throwing:error) }
        }
    }
    static func main() async throws {
        let a=Array(CommandLine.arguments.dropFirst())
        let file=URL(fileURLWithPath:a[0]), tag=a[1]
        let begin=Date()
        let root=try await Entity(contentsOf:file)
        print("Materials",inventory(root,depth:0),"load",Date().timeIntervalSince(begin),"bounds",root.visualBounds(relativeTo:nil).extents)
        if a.contains("load") { return }
        guard let device=MTLCreateSystemDefaultDevice() else{ throw Trouble.noDevice }
        let rr=try RealityRenderer()
        if !a.contains("dark") {
            let pic=URL(fileURLWithPath:"proof/diffuser.png")
            if let data=CGImageSourceCreateWithURL(pic as CFURL,nil),let image=CGImageSourceCreateImageAtIndex(data,0,nil) {
                rr.lighting.resource=try await EnvironmentResource(equirectangular:image,options:.init())
                rr.lighting.intensityExponent=Float(a.last!) ?? 1.55
                print("softbox",rr.lighting.intensityExponent)
            }
        }
        let camera=PerspectiveCamera()
        let lamp=DirectionalLight()
        lamp.light.intensity=1420
        lamp.look(at:.zero,from:a.contains("uplight") ? V(-0.25,-1.02,0.116) : V(-0.44,0.99,0.521),relativeTo:nil)
        let back=DirectionalLight()
        back.light.intensity=1830
        back.look(at:.zero,from:V(0.511,0.574,-0.371),relativeTo:nil)
        rr.entities.append(contentsOf:[root,camera,lamp,back])
        rr.activeCamera=camera
        rr.cameraSettings.colorBackground = .color(CGColor(red:0.777,green:0.815,blue:0.798,alpha:1))
        rr.cameraSettings.isToneMappingEnabled=true
        camera.camera.fieldOfViewInDegrees=27
        camera.camera.near=0.002
        camera.camera.far=8
        var play:AnimationPlaybackController?
        if let first=root.availableAnimations.first{
            play=root.playAnimation(first, transitionDuration:0,startsPaused:true)
            print("clip duration",play!.duration)
        }
        try rr.update(0.001)
        let w=1536,h=1276
        let td=MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.bgra8Unorm_srgb,width:w,height:h,mipmapped:false)
        td.usage=[.renderTarget,.shaderRead,.shaderWrite]
        td.storageMode = .shared
        guard let tex=device.makeTexture(descriptor:td) else {throw Trouble.noBuffer}
        let out=try RealityRenderer.CameraOutput(.singleProjection(colorTexture:tex))
        let ctx=CIContext(mtlDevice:device)
        let srgb=CGColorSpace(name:CGColorSpace.sRGB)!
        let tests:[(V,V,Double)]=[
            (V(-0.205,0.213,0.437),V(-0.003,0.086,0),0),
            (V(-0.205,0.213,0.437),V(-0.003,0.086,0),4.533),
            (V(0.212,0.23,-0.448),V(0,0.08,0),10.166),
            (V(-0.085,0.064,0.215),V(-0.028,0.041,0.017),6.337),
            (V(-0.124,0.156,0.189),V(-0.021,0.129,0.015),2.552),
            (V(0,-0.46,0.011),V(0,0,0),6.665),
            (V(-0.199,0.368,0.29),V(0,0.052,0),8.25),
            (V(0.093,0.13,-0.197),V(0.017,0.036,-0.034),13.01)]
        for (j,(pos,target,t)) in tests.enumerated() {
            if a.contains("pair") && j>1 { break }
            if a.contains("inlay") && j != 5 { continue }
            camera.look(at:target,from:pos,relativeTo:nil)
            play?.time=t
            for _ in 0..<(j==0 ? 3 : 2) {try await expose(rr,out)}
            let file=URL(fileURLWithPath:"proof/"+tag+"-"+String(j)+".png")
            guard let image=CIImage(mtlTexture:tex,options:[.colorSpace:srgb])?.oriented(.downMirrored) else { throw Trouble.noPicture }
            try ctx.writePNGRepresentation(of:image,to:file,format:.RGBA8,colorSpace:srgb)
            print("Wrote",j,play?.time ?? 0)
        }
        if play == nil && !a.contains("flat") {throw Trouble.noAnimation}
    }
}
