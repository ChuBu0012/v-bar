# UI Elements & Design System Skill

## 1. มันคืออะไร
ชุดคู่มือและต้นแบบ CSS Design System สำหรับสร้าง **โครงสร้างหน้าจอและองค์ประกอบ UI เชิงโต้ตอบ** ของเว็บ Interactive Learning (เช่น Dual-Pane / 3-Column Workbench, Step/Playback Bar, Callout Pins, Inline Scrubbers และระบบสี `light-dark()` + OKLCH) ในสไตล์ Tactile Technical Manual ที่กลั่นกรองใหม่จากการสังเคราะห์ 10 เว็บไซต์ต้นแบบ `[Observed]` / `[Inferred]`

---

## 2. เหมาะกับงานแบบไหน / ไม่เหมาะกับงานแบบไหน

| เหมาะกับงานแบบไหน | ไม่เหมาะกับงานแบบไหน |
|---|---|
| - เว็บสอนเชิงภาพแบบ Interactive Workbench (2-Pane หรือ 3-Column) ที่ต้องวาง Stage คู่กับ Inspector, Step Bar และ Controls `[Observed]`<br>- โปรเจกต์ที่ต้องการ Design Tokens คุมโทนกระดาษเขียนแบบ (Warm Parchment) หรือ Blueprint พร้อมสลับ Light/Dark ด้วย `light-dark()` + OKLCH `[Inferred]`<br>- ระบบที่ต้องการมาตรฐาน Accessibility (Keyboard Shortcuts, ARIA Roles) และ Dual Reduced-Motion Guard ทั้ง CSS และ JS `[Observed]` `[Inferred]`<br>- ทีมที่ต้องการ Vanilla CSS Zero-Dependency ที่ทำงานได้ทั้ง Desktop และ Mobile Collapse | - หน้า Marketing Landing Page, บล็อกบทความ หรือ E-commerce ทั่วไปที่ไม่มี Stage จำลองเชิงโต้ตอบ<br>- การออกแบบ Schema ข้อมูลบทเรียน, Routing หรือ i18n JSON (ควรใช้สกิล `lesson-architecture` ควบคู่กัน)<br>- การเขียน Physics/3D Shader/Circuit Solver ภายในตัว Stage (ควรใช้สกิลเฉพาะทางด้าน Visualization) |

---

## 3. ตัวอย่างคำสั่งที่ใช้เรียก

คัดลอก Prompt ด้านล่างไปใช้งานได้ทันที:

1. **วางระบบ Design System และ Workbench CSS ใหม่:**
   > ใช้สกิล `ui-elements-and-design-system` ช่วยออกแบบหน้า Workbench แบบ `triple` (Left Tree + Center Stage + Right Inspector) สำหรับเว็บสอนระบบเครือข่าย โดยใช้ `templates/interactive-workbench.css` โหมด `data-palette="blueprint"` พร้อม Step Bar, Playback Bar และ Theme Switcher

2. **สร้างองค์ประกอบ 3D Callout Pins และ Inline Scrubbers:**
   > ใช้สกิล `ui-elements-and-design-system` ออกแบบชุด UI Controls สำหรับบทเรียนวงจรไฟฟ้าแบบ Dual-Pane (`Stage + 4-Tab Inspector`) ที่มี 3D-to-2D Callout Pins, ปุ่ม `button.param` ปรับค่าบนโค้ด, `<output>` readout แบบ `tabular-nums`, และ WebGL Fallback Banner

3. **ตรวจสอบ Accessibility, Reduced-Motion และ Mobile Collapse:**
   > ใช้สกิล `ui-elements-and-design-system` ตรวจและปรับปรุง UI ของเว็บ Interactive Learning ปัจจุบันให้ผ่านเกณฑ์ Keyboard Shortcuts (`⌘K`, `←`/`→`, `Space`, `Esc`), ARIA Roles และ `prefers-reduced-motion` ตามเช็กลิสต์ใน `references/elements-and-tokens-guide.md`

---

## 4. ต้องเตรียมอะไรก่อน

- **Assets / Fonts:**
  - ชุดฟอนต์ **Self-Hosted `.woff2`** (แนะนำคู่ `Barlow Condensed` + `Inter` + `JetBrains Mono` หรือ Mono-only ตามแนวทางที่พบในต้นแบบ `[Observed]`)
  - *วิธีทดแทนเมื่อยังไม่มีไฟล์ฟอนต์/3D Assets:* ใน `templates/interactive-workbench.css` มี `system-ui` / `ui-monospace` fallback stack พร้อมใช้ทันที และมี `.wb-fallback-banner` (`data-webgl="unavailable"`) สำหรับแสดงเนื้อหา 2D/Tabs เมื่อยังไม่มีโมเดล 3D หรือ WebGL2 ไม่พร้อม `[Observed]` `[Inferred]`
- **Libraries / Tools:**
  - **Zero external dependencies**: ใช้เพียง Pure CSS (`light-dark()`, OKLCH, CSS Grid, `<dialog>`) โดยไม่ต้องติดตั้ง Tailwind หรือ UI library ภายนอก `[Observed]` `[Inferred]`
- **Browser Requirements:**
  - รองรับ Modern Browsers (Chrome/Edge 123+, Firefox 120+, Safari 17.5+) สำหรับฟังก์ชัน `light-dark()` และสี OKLCH (หากต้องรองรับเบราว์เซอร์เก่ากว่านั้น ให้คอมไพล์ผ่าน LightningCSS เพื่อสร้าง fallback variables `[Observed]`)

---

## 5. ผลลัพธ์ที่จะได้

เมื่อใช้งานตามขั้นตอนใน [`SKILL.md`](SKILL.md) คุณจะได้:
1. **โครงสร้าง Layout & Element Blueprint** ที่เลือกใช้ Pattern ร่วม (**C1–C10**) และองค์ประกอบเฉพาะโดเมน (**D1–D12**) ได้เหมาะสม (อ้างอิง [`references/elements-and-tokens-guide.md`](references/elements-and-tokens-guide.md))
2. **ชุด Design Tokens & Workbench Stylesheet** พร้อมใช้งานใน [`templates/interactive-workbench.css`](templates/interactive-workbench.css) ครบทั้ง Warm Parchment / Blueprint palette, Light/Dark mode, Hard-edge tactile shadows, Paper grain SVG (0 bytes network), และ Responsive Drawer
3. **มาตรฐาน Keyboard, ARIA และ Reduced Motion** ที่ครอบคลุมทั้ง OS media query และ user preference toggle

---

## 6. Visualization และ Element ในหมวดนี้

ตารางสรุป Element และ Design Tokens จากการสังเคราะห์ **10 เว็บไซต์ต้นแบบ** (ลิงก์เพื่อเป็นแรงบันดาลใจเท่านั้น ห้ามคัดลอกโค้ด เนื้อหา หรือ asset ต้นฉบับ):

| หมวด Element / Token | ตัวอย่างองค์ประกอบที่สังเคราะห์ได้ `[Observed]` / `[Inferred]` | เว็บไซต์ต้นแบบ (URL แรงบันดาลใจ) |
|---|---|---|
| **Layout & Mobile Drawers (C1)** | `triple` (3-Column Workbench) และ `dual` (`Stage + Tabbed Inspector + Dock`), Mobile Slide/Bottom Drawers | [Byte-Sized Algorithms](https://byte-sized-algorithms.vercel.app/), [Designed to Scale](https://designed-to-scale.vercel.app/), [Electronics 101](https://electronics-101-six.vercel.app/) |
| **Step Bar & Playback (C2, C3)** | Step pills `1..N`, `Play/Pause`, Speed `0.5×–2×`, Command Search (`⌘K`/`/`) | [Well-Structured Queries](https://well-structured-queries.vercel.app/), [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) |
| **Callout Pins & Camera HUD (C7, D12)** | 3D-to-2D Projected Pins, `.occluded` dashed state, HUD collision avoidance (`blockers()`), Compass/Turntable Dock | [Backcountry 101](https://backcountry-101.vercel.app/), [Fable Rover](https://fable-rover.vercel.app/), [Spark to Wheels](https://spark-to-wheels.vercel.app/) |
| **Inline Scrubbers & Part Controls (C6, D1, D4)** | Declarative `choice`/`toggle`/`range`, `button.param` บนโค้ด read-only, Interactive SVG `<g role="button">`, `<output>` readout | [Learn Arduino](https://learn-arduino-red.vercel.app/), [How It's Wired](https://how-its-wired.vercel.app/), [Electronics 101](https://electronics-101-six.vercel.app/) |
| **Design Tokens & Paper Craft (C4, D6)** | Warm Parchment (`#ebe5d4`–`#fbfaf6`), Crisp Blueprint (`#fdfdfe`+`#0032a0`), `feTurbulence` grain, Hard-edge shadows, `light-dark()` | ทั้ง 10 เว็บไซต์ข้างต้น (ดูรายละเอียดเทียบรายเว็บใน `analysis/synthesis/`) |

---

## 7. ข้อจำกัดและความมั่นใจของข้อมูล

- **การแปลงเป็น OKLCH และ `templates/interactive-workbench.css` (`[Inferred]`):** ชุดโทเค็นใน template ออกแบบขึ้นใหม่ทั้งหมดโดยกลั่นจากค่าสี hex และสัดส่วนที่สังเกตได้จากเว็บต้นแบบ ไม่ใช่โค้ด CSS ที่คัดลอกมาจากเว็บใดเว็บหนึ่ง
- **สถานะ Dark Mode ในบางเว็บ 3D (`[Unknown]`):** พบตัวแปร `--lightningcss-light`/`--lightningcss-dark` ใน CSS bundle ของ `electronics-101`, `how-its-wired`, `learn-arduino` และ `spark-to-wheels` แต่ไม่พบปุ่มสลับธีมใน UI จริง จึงยืนยันไม่ได้ว่าเป็นฟีเจอร์ที่ปิดไว้หรือเป็นผลจาก build tool
- **ฟีเจอร์ที่ปิดสถานะ `soon` และบาง Rule ที่ไม่ทำงาน (`[Unknown]` / `[Observed]`):** แท็บที่ยังไม่เปิด (`Practice`, `Cheatsheets`, `Challenges`, `Progress`, `Design Lab`), การ์ดที่ซ่อนอยู่ (`#nav-card`, `#power-card` ใน `fable-rover`), และ class `html.compact` ใน `how-its-wired` ไม่ได้แสดงผลในสภาพแวดล้อมทดสอบ จึงยังประเมินพฤติกรรม runtime จริงไม่ได้
- **ข้อมูลผู้สร้างและลิขสิทธิ์ (`[Observed]` / `[Unknown]`):** 9 จาก 10 เว็บระบุผู้สร้าง `@DilumSanjaya` ชัดเจน ส่วน `fable-rover` ไม่พบข้อมูลผู้สร้างในรายงานวิเคราะห์ และยังไม่ยืนยันสถานะ open-source license ของซอร์สโค้ดต้นแบบ
