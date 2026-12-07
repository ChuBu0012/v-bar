# viz-3d-and-mechanical

> Sub-skill สำหรับสร้างเวที 3 มิติเชิงวิศวกรรมและกลไกด้วย Three.js (WebGL2) แบบ Procedural Assembly พร้อม Exploded View, Cutaway/X-Ray, 3D-to-2D Callouts, Dual Viewport และ `.no-webgl` Fallback

---

## 1. มันคืออะไร

`viz-3d-and-mechanical` คือชุดแนวทางและโครงสร้างโค้ดเริ่มต้นสำหรับสร้าง **ฉาก 3 มิติเชิงกลไกและวิศวกรรม** (เช่น เครื่องยนต์ ระบบส่งกำลัง ยานสำรวจ หรืออุปกรณ์ไฟฟ้าผ่าซีก) บน WebGL2 โดยประกอบชิ้นส่วนจากเรขาคณิตคณิตศาสตร์ (Procedural Geometry) ล้วน `[Observed]`
รองรับการแยกชิ้นส่วนแบบ `EXPLODE`, การสลับมุมมอง `SHADED` / `LINE` / `X-RAY`, เส้นชี้ชิ้นส่วน `3D-to-2D Callouts`, หน้าต่างฉายภาพ `Orthographic Tri-View`, และการถอยกลับเป็นโหมด `.no-webgl` เมื่อเบราว์เซอร์ไม่รองรับ GPU `[Observed]`

---

## 2. เหมาะกับงานแบบไหน / ไม่เหมาะกับงานแบบไหน

### เหมาะกับงานแบบไหน
- **โมเดลเครื่องจักร กลไก และระบบขับเคลื่อน**: เช่น ชุดเกียร์ ดิฟเฟอเรนเชียล ลูกสูบ ช่วงล่าง Rocker-Bogie หรือตู้เบรกเกอร์ผ่าซีกที่ต้องหมุนดูความสัมพันธ์เชิงพื้นที่ `[Observed]`
- **สื่อการสอนแบบ Exploded View & Inspector**: ผู้เรียนคลิกที่ชิ้นส่วน 3D หรือเลื่อน slider เพื่อแยกชิ้นส่วนดูไส้ใน พร้อมเส้น leader SVG ชี้ชื่อและค่าพารามิเตอร์แบบเรียลไทม์ `[Observed]`
- **โปรเจกต์ที่ไม่มีไฟล์ `.glb`/`.gltf` และต้องการโหลดเร็ว**: เว็บต้นแบบทั้ง `spark-to-wheels` และ `fable-rover` ใช้โมเดล procedural ทั้งหมด ทำให้ payload เริ่มต้นเล็ก (~276–810 KB transfer) และปรับรูปทรง/จำนวนฟัน/ขนาดจากโค้ดได้ทันที `[Observed]` `[Inferred]`

### ไม่เหมาะกับงานแบบไหน
- **แผนภาพ 2D ล้วน หรือ Flow / Sequence Diagram**: งานอย่างตาราง SQL, เครือข่าย 2.5D หรือกราฟเวลาควรใช้ `Inline SVG` หรือ `Canvas 2D` เพื่อไม่ต้องแบก WebGL + Three.js (~150–317 KB) และเวลา compile shader `[Observed]`
- **โมเดลออร์แกนิกหรือรายละเอียดเชิงศิลป์สูง**: เช่น ตัวละคร สิ่งมีชีวิต หรือภูมิประเทศสแกน 3D ที่เขียนด้วย primitive/extrude ไม่คุ้ม — กรณีนั้นควรปั้นไฟล์ `.glb` แล้วใช้เฉพาะระบบ stage และ callout ของ skill นี้ `[Inferred]`

---

## 3. ตัวอย่างคำสั่งที่ใช้เรียก

คัดลอกคำสั่งด้านล่างไปวางเพื่อเรียกใช้งาน Skill นี้ได้ทันที:

**ตัวอย่างที่ 1 — สร้างชุดกลไกพร้อม Exploded View และ Callouts**
```text
ใช้ skill viz-3d-and-mechanical สร้างหน้า Interactive 3D อธิบายกลไกชุดเฟืองทด 2 จังหวะแบบ procedural geometry (ไม่มีไฟล์ .glb) มี slider ปรับ Exploded View, ปุ่มสลับโหมด Shaded/Line/X-Ray, เส้น SVG callout ชี้ 5 ชิ้นส่วนหลัก และการ์ด fallback .no-webgl
```

**ตัวอย่างที่ 2 — สร้างหน้าจำลองยานสำรวจพร้อม Dual Viewport (Persp + Ortho Tri-View)**
```text
ใช้ skill viz-3d-and-mechanical ออกแบบระบบ 3D Engineering Blueprint ของรถสำรวจ 6 ล้อ โดยให้ viewport หลักเป็น PerspectiveCamera ที่หมุนซูมได้ และมุมล่างซ้ายเป็น Dual Viewport แบบ Orthographic Tri-View (Front / Side / Top) ในโหมด LINE พร้อม Custom Shader เส้น contour พื้นผิว
```

**ตัวอย่างที่ 3 — เชื่อม 3D Cutaway เข้ากับบทเรียนแบบ Tabs และ Controls**
```text
ใช้ skill viz-3d-and-mechanical วางโครงสร้าง Two-Pane Stage สำหรับสอนเครื่องยนต์ 4 จังหวะ ฝั่งซ้ายเป็นเวที Three.js แบบ procedural cutaway ที่ซิงค์เฟส animation กับแท็บ Steps และ Controls ฝั่งขวา พร้อมปุ่ม Zoom to it และ fallback แผนภาพ SVG 2D เมื่อไม่มี WebGL
```

---

## 4. ต้องเตรียมอะไรก่อน

### Assets & Models (และการสร้างทดแทนเมื่อไม่มี `.glb`/`.gltf`)
- **เมื่อไม่มีไฟล์ `.glb`/`.gltf` (แนวทางหลักของ Skill นี้)**:
  ไม่ต้องเตรียมไฟล์โมเดล 3D ภายนอกเลย — ให้สร้างชิ้นส่วนทดแทนด้วย **Procedural Geometry ของ Three.js** แทน `[Observed]`:
  - ชิ้นส่วนทรงกระบอก/กลึงสมมาตร (เพลา, ปลอกสูบ, ล้อ, ดุม) → `CylinderGeometry` / `LatheGeometry` `[Observed]`
  - ชิ้นส่วนหน้าตัด (เฟือง, โครงยึด, หน้าตัดเสื้อสูบ) → `THREE.Shape` + `ExtrudeGeometry` `[Observed]`
  - ท่อโค้ง, สายไฟ, คอยล์สปริง → `CatmullRomCurve3` + `TubeGeometry` `[Observed]`
  - ชิ้นส่วนซ้ำจำนวนมาก (น็อต, ซี่ล้อ, ก้อนหิน) → `InstancedMesh` `[Observed]`
  - โครงเส้นขอบสำหรับโหมด `LINE` / `X-RAY` → `EdgesGeometry` + `LineSegments` `[Observed]`
- **ทางเลือกเมื่ออยากใช้โมเดลปั้นมือ**: หากต้องการรูปทรงซับซ้อนมาก (เช่น ตัวถังโค้งมน) ให้ปั้นใน Blender แยก node ตามชื่อชิ้นส่วน (`chassis`, `interior`, `wheel_*`) แล้ว export เป็น `.glb` (บีบอัด Draco/Meshopt) จากนั้นใช้ `EdgesGeometry` สร้างเส้นขอบทับใน Three.js ได้เช่นกัน `[Inferred]`

### Libraries & Tools
- **Library หลัก**: `three` (ES Module) — ไม่บังคับ React/Vue/Tailwind หรือฟิสิกส์ WASM ภายนอก สามารถใช้ Vanilla JS/TS + DOM + Inline SVG ได้ทันที `[Observed]`
- **Build tool (แนะนำ)**: Vite สำหรับ bundle + code-splitting chunk ของ Three.js ออกจาก UI shell `[Observed]`
- **ฟอนต์ (แนะนำ)**: ฟอนต์ monospace (`IBM Plex Mono` หรือ `JetBrains Mono`) และ sans-serif แบบ industrial (`Barlow` / `Sofia Sans`) สำหรับตัวเลขสเปกและ callout `[Observed]`

### Browser Requirements
- **WebGL2** และ Hardware Acceleration (พร้อม fallback `.no-webgl` หรือ `webglcontextlost` modal สำหรับเครื่องที่ปิด WebGL) `[Observed]`
- รองรับ `ResizeObserver`, SVG DOM (`createElementNS`), และ `prefers-reduced-motion` `[Observed]`

---

## 5. ผลลัพธ์ที่จะได้

เมื่อทำตามขั้นตอนใน [`SKILL.md`](SKILL.md) และเริ่มต้นจาก [`templates/procedural-exploded-stage.js`](templates/procedural-exploded-stage.js) จะได้:
1. **3D Mechanical Stage ที่โต้ตอบได้**: หมุน/ซูมกล้อง, คลิกเลือกชิ้นส่วน (`Raycaster`), เลื่อนแยกชิ้นส่วน (`EXPLODE` lerp), และสลับโหมดแสดงผล (`SHADED` / `LINE` / `X-RAY`) `[Observed]` `[Inferred]`
2. **SVG/DOM Callout Overlay**: ป้ายชื่อชิ้นส่วนและเส้นโยง leader lines ที่ฉายพิกัด 3D → 2D ซิงค์ตามเฟรมกล้อง พร้อมตรวจจุดอยู่หลังกล้อง/ถูกบัง `[Observed]`
3. **ตัวเลือก Dual Viewport & Shaders**: แนวทางเพิ่ม Orthographic Tri-View (`#mini`), เส้นขอบ Ink/Inverted-Hull, และ contour terrain shader ตาม [`references/procedural-3d-and-shaders.md`](references/procedural-3d-and-shaders.md) `[Observed]`
4. **Graceful Degradation (`.no-webgl`)**: ระบบตรวจสอบ WebGL ที่ไม่ทำให้หน้าพัง และเปิดทางให้แสดง 2D schematic/เนื้อหาบทเรียนต่อได้ทันที `[Observed]`

---

## 6. Visualization และ Element ในหมวดนี้

| รูปแบบ / Element | หน้าที่และการทำงาน | วิธี Render | เว็บต้นแบบที่เป็นแรงบันดาลใจ |
|---|---|---|---|
| **Procedural Mechanical Cutaway Stage** | จำลองชิ้นส่วนเครื่องจักร/ระบบกลไกและจลนศาสตร์แบบไม่มี `.glb` `[Observed]` | WebGL2 (`Three.js` primitives, `Extrude`, `Lathe`, `Tube`) | [Spark to Wheels](https://spark-to-wheels.vercel.app/), [How It's Wired](https://how-its-wired.vercel.app/) |
| **Multi-Mode Vehicle + Explode (`SHADED`/`LINE`/`X-RAY`)** | สลับสไตล์วัสดุ 3 โหมด พร้อม `EXPLODE` lerp และเผยชิ้นส่วนภายใน (`interior`) `[Observed]` | WebGL2 (`Mesh` + `LineSegments`, `depthTest: false`) | [ER-6 Terrain Explorer (`fable-rover`)](https://fable-rover.vercel.app/) |
| **3D-to-2D Callout Pins & Leader Lines** | ฉายพิกัด anchor จาก 3D มาวาดเส้น SVG และป้าย DOM พร้อมสถานะ `.occluded` `[Observed]` | `Vector3.project()` + SVG `<path>` + DOM | [Spark to Wheels](https://spark-to-wheels.vercel.app/), [ER-6 Terrain Explorer](https://fable-rover.vercel.app/) |
| **Orthographic Tri-View (`#mini`)** | แสดงมุมมองวิศวกรรม Front / Side / Top แบบเรียลไทม์ด้วย `setViewport`/`setScissor` `[Observed]` | Secondary `WebGLRenderer` + 3 `OrthographicCamera`s | [ER-6 Terrain Explorer (`fable-rover`)](https://fable-rover.vercel.app/) |
| **Custom Shaders & Terrain Contours** | Heightfield vertex displacement, เส้นชั้นความสูง `fwidth()`, Inverted-Hull outline `[Observed]` | GLSL `onBeforeCompile` / `ShaderMaterial` + `InstancedMesh` | [ER-6 Terrain Explorer (`fable-rover`)](https://fable-rover.vercel.app/) |
| **Graceful `.no-webgl` Fallback** | ซ่อน canvas แล้วแสดงการ์ดแจ้งเตือนโดยยังคงใช้งานแท็บเนื้อหา/2D SVG ได้ `[Observed]` | DOM class `.no-webgl` + Error boundary | [Spark to Wheels](https://spark-to-wheels.vercel.app/), [How It's Wired](https://how-its-wired.vercel.app/) |

---

## 7. ข้อจำกัดและความมั่นใจของข้อมูล

ข้อมูลสถาปัตยกรรมอ้างอิงจากรายงานวิเคราะห์ Phase 1–2 ใน `docs/interactive-learning-analysis/` ซึ่งมีข้อจำกัดที่ต้องทราบดังนี้:
- **ภาพเรนเดอร์ 3D จริงของ `spark-to-wheels` และ `how-its-wired` เป็น `[Unknown]` ในภาพนิ่งทดสอบ**: สภาพแวดล้อม headless Chromium ที่ใช้เก็บหลักฐานไม่สามารถ initialize WebGLRenderer บนสองเว็บนี้ได้ (แสดงการ์ด fallback `3D VIEW UNAVAILABLE`) จึงยืนยันรายละเอียด Three.js, procedural geometries และ shaders จากการวิเคราะห์ JS bundles โดยตรง (`[Observed]`) แต่ยังไม่เห็นคุณภาพแสงเงาและเฟรมเรตบน GPU จริงของสองเว็บนั้น (`[Unknown]`) `[Observed]`
- **`fable-rover` ผ่านการเรนเดอร์ WebGL จริงในภาพนิ่งทดสอบ**: ยืนยันภาพของโหมด `SHADED`, `LINE`, `EXPLODE`, `LABELS` และ Dual Viewport `#mini` ได้โดยตรง (`[Observed]`) ยกเว้นการลากหมุน/ขับ `W/S/A/D` ต่อเนื่องและโหมดกลางคืน `SOL` ที่ไม่ได้บันทึกเป็นวิดีโอ (`[Unknown]` / `[Inferred]`) `[Observed]`
- **แนวทางบางส่วนเป็น `[Inferred]`**: เช่น การใช้ `Float32Array` + `DataTexture` เพื่อรักษา CPU–GPU heightfield parity, การใช้ `.glb` low-poly + `EdgesGeometry` เป็นทางเลือกแทน procedural 100%, และเทคนิคแยก logic `StageEngine` กับ `LessonRig` เพื่อนำโครงสร้างไปสร้างซ้ำได้ง่าย `[Inferred]`

---

### ไฟล์ในชุด Skill นี้
- [`SKILL.md`](SKILL.md) — ขั้นตอนทำงานและกฎการสร้างหลักสำหรับ Agent
- [`references/procedural-3d-and-shaders.md`](references/procedural-3d-and-shaders.md) — คู่มือเทคนิค Procedural Assembly, Explode Lerp, Projection, Dual Viewport, Shaders และ Fallback
- [`templates/procedural-exploded-stage.js`](templates/procedural-exploded-stage.js) — โค้ดเริ่มต้น Three.js ES Module (สร้างใหม่ทั้งหมด)
