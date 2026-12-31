/* What a photograph says about itself and about the person in it, measured by this Mac: tools/photo-measure.cjs compiles this file once and talks to it. It measures and cuts out; it never makes a picture of anybody.
   Reads one JSON list of jobs from the standard input and answers with one JSON list:
     {do:"open", from, to:DIR, long:3000}            the photo upright as photo.jpg, every map it carries as a grey PNG (hair, skin, teeth, glasses, sky, person; near.png: how near, white = nearest), and what the camera wrote down
     {do:"person", from, to:FILE}                    the outline of the person as a grey PNG (Vision), for photos that carry no such map
     {do:"warp", from, to:FILE, w, h, m:[9]}         a new view: pixel (x, y) of the answer is taken from m * (x, y, 1) of the photo
     {do:"face", from, tries:9, near:[x, y]}         76 landmarks of the face nearest to that place, in pixels from the upper left, the middle of several tries with a slightly other frame; spread: how far these lay apart
   Everything is in pixels of the upright picture, y down. */
import Foundation
import Vision
import CoreImage
import AVFoundation
import ImageIO
import UniformTypeIdentifiers

typealias Dict = [String: Any]
func fail(_ s: String) -> Dict { ["error": s] }
func save(_ image: CGImage, _ path: String, _ type: UTType, quality: Double = 0.95) {
  guard let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, type.identifier as CFString, 1, nil) else { return }
  CGImageDestinationAddImage(d, image, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
  CGImageDestinationFinalize(d)
}
func open(_ path: String) -> CGImage? {
  guard let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil) else { return nil }
  let p = CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? Dict ?? [:]
  let long = max(p[kCGImagePropertyPixelWidth as String] as? Int ?? 9999, p[kCGImagePropertyPixelHeight as String] as? Int ?? 9999)
  return CGImageSourceCreateThumbnailAtIndex(s, 0, [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true, kCGImageSourceThumbnailMaxPixelSize: long] as CFDictionary)
}
func shrink(_ image: CGImage, _ long: Int) -> CGImage {
  let k = min(1, Double(long) / Double(max(image.width, image.height)))
  if k == 1 { return image }
  let w = Int((Double(image.width) * k).rounded()), h = Int((Double(image.height) * k).rounded())
  let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  c.interpolationQuality = .high
  c.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
  return c.makeImage()!
}
/* 8 bits of grey out of one plane of a pixel buffer; floats are stretched between their least and their greatest number, which are given back. */
func grey(_ b: CVPixelBuffer) -> (CGImage, Double, Double)? {
  CVPixelBufferLockBaseAddress(b, .readOnly); defer { CVPixelBufferUnlockBaseAddress(b, .readOnly) }
  let w = CVPixelBufferGetWidth(b), h = CVPixelBufferGetHeight(b), row = CVPixelBufferGetBytesPerRow(b)
  guard let base = CVPixelBufferGetBaseAddress(b) else { return nil }
  var out = [UInt8](repeating: 0, count: w * h), lo = 0.0, hi = 1.0
  let kind = CVPixelBufferGetPixelFormatType(b)
  if kind == kCVPixelFormatType_OneComponent8 { for y in 0..<h { let p = base.advanced(by: y * row).assumingMemoryBound(to: UInt8.self); for x in 0..<w { out[y * w + x] = p[x] } } }
  else {
    var v = [Float](repeating: 0, count: w * h)
    if kind == kCVPixelFormatType_DisparityFloat32 || kind == kCVPixelFormatType_DepthFloat32 || kind == kCVPixelFormatType_OneComponent32Float { for y in 0..<h { let p = base.advanced(by: y * row).assumingMemoryBound(to: Float.self); for x in 0..<w { v[y * w + x] = p[x] } } }
    else { return nil }
    let good = v.filter { $0.isFinite }; lo = Double(good.min() ?? 0); hi = Double(good.max() ?? 1)
    for i in 0..<v.count { out[i] = v[i].isFinite ? UInt8(max(0, min(255, (Double(v[i]) - lo) / max(1e-9, hi - lo) * 255 + 0.5))) : 0 }
  }
  let p = CGDataProvider(data: Data(out) as CFData)!
  return (CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGBitmapInfo(rawValue: 0), provider: p, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!, lo, hi)
}
func openPhoto(_ j: Dict) -> Dict {
  let from = j["from"] as! String, to = j["to"] as! String
  guard let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: from) as CFURL, nil), let image = open(from) else { return fail("cannot read " + from) }
  try? FileManager.default.createDirectory(atPath: to, withIntermediateDirectories: true)
  let small = shrink(image, j["long"] as? Int ?? 3000)
  save(small, to + "/photo.jpg", .jpeg)
  let p = CGImageSourceCopyPropertiesAtIndex(s, 0, nil) as? Dict ?? [:], e = p[kCGImagePropertyExifDictionary as String] as? Dict ?? [:], t = p[kCGImagePropertyTIFFDictionary as String] as? Dict ?? [:]
  let turned = CGImagePropertyOrientation(rawValue: UInt32(p[kCGImagePropertyOrientation as String] as? Int ?? 1)) ?? .up
  var o: Dict = ["w": small.width, "h": small.height, "full": [image.width, image.height]], maps: Dict = [:]
  func put(_ a: String, _ k: CFString, _ d: Dict) { if let v = d[k as String] as? NSNumber { o[a] = v.doubleValue } }
  put("focal35", kCGImagePropertyExifFocalLenIn35mmFilm, e); put("focal", kCGImagePropertyExifFocalLength, e); put("f", kCGImagePropertyExifFNumber, e); put("zoom", kCGImagePropertyExifDigitalZoomRatio, e); put("metres", kCGImagePropertyExifSubjectDistance, e)
  if let i = (e[kCGImagePropertyExifISOSpeedRatings as String] as? [Int])?.first { o["iso"] = i }
  o["camera"] = t[kCGImagePropertyTIFFModel as String] as? String; o["lens"] = e[kCGImagePropertyExifLensModel as String] as? String
  func aux(_ k: CFString) -> Dict? { CGImageSourceCopyAuxiliaryDataInfoAtIndex(s, 0, k) as? Dict }
  func keep(_ name: String, _ b: CVPixelBuffer) -> (Double, Double)? { guard let (g, lo, hi) = grey(b) else { return nil }; save(g, to + "/" + name + ".png", .png); maps[name] = [g.width, g.height]; return (lo, hi) }
  for (name, k) in [("hair", kCGImageAuxiliaryDataTypeSemanticSegmentationHairMatte), ("skin", kCGImageAuxiliaryDataTypeSemanticSegmentationSkinMatte), ("teeth", kCGImageAuxiliaryDataTypeSemanticSegmentationTeethMatte), ("glasses", kCGImageAuxiliaryDataTypeSemanticSegmentationGlassesMatte), ("sky", kCGImageAuxiliaryDataTypeSemanticSegmentationSkyMatte)] {
    if let d = aux(k), let m = try? AVSemanticSegmentationMatte(fromImageSourceAuxiliaryDataType: k, dictionaryRepresentation: d) { _ = keep(name, m.applyingExifOrientation(turned).mattingImage) } }
  if let d = aux(kCGImageAuxiliaryDataTypePortraitEffectsMatte), let m = try? AVPortraitEffectsMatte(fromDictionaryRepresentation: d) { _ = keep("person", m.applyingExifOrientation(turned).mattingImage) }
  for (k, near) in [(kCGImageAuxiliaryDataTypeDisparity, true), (kCGImageAuxiliaryDataTypeDepth, false)] where maps["near"] == nil { if let d = aux(k), let m = try? AVDepthData(fromDictionaryRepresentation: d) {
    let q = m.converting(toDepthDataType: kCVPixelFormatType_DisparityFloat32).applyingExifOrientation(turned); _ = near
    if let r = keep("near", q.depthDataMap) { o["near"] = ["lo": r.0, "hi": r.1, "true": m.depthDataAccuracy == .absolute] as Dict }
    if let c = m.cameraCalibrationData { let a = c.intrinsicMatrix, z = c.intrinsicMatrixReferenceDimensions, k = Double(max(small.width, small.height)) / Double(max(z.width, z.height)); o["focalPx"] = Double(a.columns.0.x) * k; o["reference"] = [Double(z.width), Double(z.height)] } } }
  o["maps"] = maps; return o
}
func person(_ j: Dict) -> Dict {
  guard let image = open(j["from"] as! String) else { return fail("cannot read") }
  let r = VNGeneratePersonSegmentationRequest(); r.qualityLevel = .accurate; r.outputPixelFormat = kCVPixelFormatType_OneComponent8
  do { try VNImageRequestHandler(cgImage: image).perform([r]) } catch { return fail("\(error)") }
  guard let b = r.results?.first?.pixelBuffer, let (g, _, _) = grey(b) else { return fail("nobody") }
  save(g, j["to"] as! String, .png); return ["w": g.width, "h": g.height]
}
/* Straight averages over a grid as fine as the photo, so that a smaller view does not flicker. */
func warp(_ j: Dict) -> Dict {
  guard let image = open(j["from"] as! String) else { return fail("cannot read " + (j["from"] as! String)) }
  let W = j["w"] as! Int, H = j["h"] as! Int, m = (j["m"] as! [NSNumber]).map { $0.doubleValue }, w = image.width, h = image.height
  let c = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  c.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h)); let p = c.data!.assumingMemoryBound(to: UInt8.self)
  var lin = [Float](repeating: 0, count: 256); for i in 0..<256 { let v = Float(i) / 255; lin[i] = v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
  let plain = j["plain"] as? Bool ?? false; if plain { for i in 0..<256 { lin[i] = Float(i) / 255 } }
  func at(_ x: Double, _ y: Double) -> (Double, Double) { let d = m[6] * x + m[7] * y + m[8]; return ((m[0] * x + m[1] * y + m[2]) / d, (m[3] * x + m[4] * y + m[5]) / d) }
  let a = at(Double(W) / 2, Double(H) / 2), b = at(Double(W) / 2 + 1, Double(H) / 2), n = max(1, min(8, Int((hypot(b.0 - a.0, b.1 - a.1) * 1.2).rounded(.up))))
  var out = [UInt8](repeating: 255, count: W * H * 4)
  out.withUnsafeMutableBufferPointer { q in let o = q.baseAddress!; DispatchQueue.concurrentPerform(iterations: H) { y in for x in 0..<W { var s = [Float](repeating: 0, count: 3)
    for u in 0..<n { for v in 0..<n { let (X, Y) = at(Double(x) + (Double(u) + 0.5) / Double(n), Double(y) + (Double(v) + 0.5) / Double(n)), fx = min(max(X - 0.5, 0), Double(w - 1)), fy = min(max(Y - 0.5, 0), Double(h - 1)), ix = min(Int(fx), w - 2), iy = min(Int(fy), h - 2), ax = Float(fx - Double(ix)), ay = Float(fy - Double(iy)), i = (iy * w + ix) * 4
      for k in 0..<3 { s[k] += (lin[Int(p[i + k])] * (1 - ax) + lin[Int(p[i + 4 + k])] * ax) * (1 - ay) + (lin[Int(p[i + w * 4 + k])] * (1 - ax) + lin[Int(p[i + w * 4 + 4 + k])] * ax) * ay } } }
    for k in 0..<3 { let v = s[k] / Float(n * n), e = plain ? v : v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055; o[(y * W + x) * 4 + k] = UInt8(max(0, min(255, e * 255 + 0.5))) } } } }
  let d = CGDataProvider(data: Data(out) as CFData)!
  save(CGImage(width: W, height: H, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: W * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue), provider: d, decode: nil, shouldInterpolate: false, intent: .defaultIntent)!, j["to"] as! String, .png)
  return ["w": W, "h": H]
}
let PARTS: [(String, (VNFaceLandmarks2D) -> VNFaceLandmarkRegion2D?)] = [("jaw", { $0.faceContour }), ("eyeL", { $0.leftEye }), ("eyeR", { $0.rightEye }), ("browL", { $0.leftEyebrow }), ("browR", { $0.rightEyebrow }), ("nose", { $0.nose }), ("crest", { $0.noseCrest }), ("middle", { $0.medianLine }), ("lips", { $0.outerLips }), ("mouth", { $0.innerLips }), ("pupilL", { $0.leftPupil }), ("pupilR", { $0.rightPupil })]
func face(_ j: Dict) -> Dict {
  guard let image = open(j["from"] as! String) else { return fail("cannot read " + (j["from"] as! String)) }
  let W = Double(image.width), H = Double(image.height), near = (j["near"] as? [NSNumber])?.map { $0.doubleValue } ?? [W / 2, H / 2], tries = j["tries"] as? Int ?? 9
  let h = VNImageRequestHandler(cgImage: image), find = VNDetectFaceRectanglesRequest()
  do { try h.perform([find]) } catch { return fail("\(error)") }
  let far = { (f: VNFaceObservation) -> Double in hypot(f.boundingBox.midX * W - near[0], (1 - f.boundingBox.midY) * H - near[1]) / Double(f.boundingBox.height) }
  guard let f = (find.results ?? []).min(by: { far($0) < far($1) }) else { return fail("no face") }
  var got: [String: [[(Double, Double)]]] = [:], angles: [[Double]] = [], sure = 0.0
  for t in 0..<tries {
    // Frames a little larger, smaller, higher, lower: always the same ones.
    let a = Double(t) * 2.399963, r = tries == 1 ? 0 : sqrt(Double(t) / Double(tries)) * 0.045, k = 1 + (tries == 1 ? 0 : 0.05 * sin(Double(t) * 1.7)), b = f.boundingBox
    let box = CGRect(x: b.midX - b.width * k / 2 + b.width * r * cos(a), y: b.midY - b.height * k / 2 + b.height * r * sin(a), width: b.width * k, height: b.height * k)
    let q = VNDetectFaceLandmarksRequest(); q.inputFaceObservations = [VNFaceObservation(requestRevision: VNDetectFaceRectanglesRequestRevision3, boundingBox: box, roll: f.roll, yaw: f.yaw, pitch: f.pitch)]
    try? h.perform([q])
    guard let g = q.results?.first, let l = g.landmarks else { continue }
    for (n, part) in PARTS { if let p = part(l) { got[n, default: []].append(p.pointsInImage(imageSize: CGSize(width: W, height: H)).map { (Double($0.x), H - Double($0.y)) }) } }
    sure += Double(l.confidence); angles.append([g.roll, g.yaw, g.pitch].map { $0?.doubleValue ?? 0 })
  }
  if got.isEmpty { return fail("no landmarks") }
  func mid(_ v: [Double]) -> Double { let s = v.sorted(), n = s.count, c = max(1, n / 2), a = (n - c) / 2; return s[a..<(a + c)].reduce(0, +) / Double(c) }
  var points: Dict = [:], spread: Dict = [:]
  for (n, L) in got { let c = L.map(\.count).min() ?? 0; var P: [[Double]] = [], S: [Double] = []
    for i in 0..<c { let x = L.map { $0[i].0 }, y = L.map { $0[i].1 }, mx = mid(x), my = mid(y); P.append([mx, my]); S.append(sqrt(zip(x, y).map { ($0 - mx) * ($0 - mx) + ($1 - my) * ($1 - my) }.reduce(0, +) / Double(L.count))) }
    points[n] = P; spread[n] = S }
  let b = f.boundingBox
  return ["points": points, "spread": spread, "roll": mid(angles.map { $0[0] }), "yaw": mid(angles.map { $0[1] }), "pitch": mid(angles.map { $0[2] }), "box": [b.minX * W, (1 - b.maxY) * H, b.width * W, b.height * H], "sure": sure / Double(max(1, angles.count)), "w": W, "h": H]
}
setvbuf(stdout, nil, _IOFBF, 0)
let jobs = (try? JSONSerialization.jsonObject(with: FileHandle.standardInput.readDataToEndOfFile())) as? [Dict] ?? []
let answers = jobs.map { j -> Dict in autoreleasepool { switch j["do"] as? String { case "open": return openPhoto(j); case "person": return person(j); case "warp": return warp(j); case "face": return face(j); default: return fail("what?") } } }
FileHandle.standardOutput.write(try! JSONSerialization.data(withJSONObject: answers))
