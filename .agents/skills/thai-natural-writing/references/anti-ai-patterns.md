# Anti-AI Patterns & Natural Thai Reference

Consult this reference when auditing or rewriting Thai drafts to strip machine-generated tells.

---

## 1. Banned Thai AI Buzzwords & Connectors

Cut these immediately or replace with concrete facts / plain Thai:

| AI Tell (Ban) | Why it sounds synthetic | Natural Thai alternative |
|---|---|---|
| `ไม่เพียงแต่ X แต่ยังรวมถึง Y` | Direct translation of *"not only X, but also Y"* | State both directly: `ได้ทั้ง X และ Y` or split into 2 sentences |
| `ปฏิเสธไม่ได้เลยว่า…` | Direct translation of *"It cannot be denied that…"* | Delete and state the claim directly |
| `ในยุคที่โลกหมุนไปอย่างรวดเร็ว…` | Classic AI throat-clearing intro | Delete; open with the actual problem or fact |
| `ปลดล็อกศักยภาพ` / `ดำดิ่งลงไป` | Literal *"unlock potential"* / *"dive into"* | `ช่วยให้ทำ…ได้เร็วขึ้น` / `มาดูรายละเอียดของ…` |
| `โซลูชันครบวงจร` / `ยกระดับไปอีกขั้น` | Generic marketing fluff | Name the actual capability or metric |
| `อย่างบูรณาการ` / `อย่างมีนัยสำคัญ` / `มิติอันหลากหลาย` / `อย่างเป็นรูปธรรมและยั่งยืน` | Hollow formal padding | Give the concrete number, scope, or mechanism |
| `หวังว่าอีเมลฉบับนี้จะพบว่าคุณสบายดี` | Literal *"I hope this email finds you well"* | Start with `สวัสดีครับคุณ [ชื่อ]` + the point |
| `นอกจากนี้` / `ยิ่งไปกว่านั้น` / `อย่างไรก็ตาม` / `เป็นที่น่าสังเกตว่า` (repeated every paragraph) | Mechanical essay linking | Order by cause → effect, or use short links (`แต่`, `อีกอย่าง`, `ส่วนเรื่อง…`) |
| `โดยสรุปแล้วสิ่งนี้จึงมีคุณค่าอย่างยิ่งสืบไป` / `ผลการทดลองแสดงให้เห็นว่า…` (when repeating facts already stated) | Generic AI wrap-up praise or redundant summary tail | End right after the last substantive point |

---

## 2. English Technical & Specialist Terms vs Phonetic Thai Transliteration

Thai speakers write common English technical terms, workplace words, and **specialist domain names or modifiers** (coffee, food, design, music, sports) **in English** whenever there is no widely naturalized Thai spelling — not forced phonetic Thai script and not stiff dictionary translations.

| Avoid (Phonetic Thai / Stiff Translation) | Prefer (Natural English / Native Thai) | Example in Context |
|---|---|---|
| `บั๊ก` / `ข้อผิดพลาดของโปรแกรม` | `Bug` | `ระบบ Test เจอ Bug ตรงหน้า Checkout` |
| `เทสต์` / `ชุดเทสต์` | `Test` / `Automated Test` | `รัน Test ก่อนขึ้น Production` |
| `ซอฟต์แวร์` / `เครื่องมือ AI` | `Software` / `AI Tool` | `นักพัฒนา Software ใช้ AI Tool ช่วยลดงานซ้ำ` |
| `ฟีดแบ็ก` / `เดดไลน์` | `Feedback` / `Deadline` | `รบกวนแจ้ง Feedback ก่อน Deadline วันพฤหัสครับ` |
| `รีวิว` / `ดีพลอย` / `ฟีเจอร์` | `Review` / `Deploy` / `Feature` | `ช่วย Review PR ของ Feature นี้ก่อน Deploy` |
| `แคช` / `ล็อก` / `สคีมา` | `Cache` / `Log` / `Schema` | `เช็ก Log แล้วเจอว่า Cache หลุดตอน Restart` |
| `ซิงเกิล` / `ดับเบิล` / `ทริปเปิล` | `Single` / `Double` / `Triple` *(or drop if default)* | `Espresso` *(drop `(ซิงเกิล)` since single is default)*, `Double Shot` |
| `เฟรนช์เพรส` / `โคลด์บรูว์` / `ริสเทรตโต` / `พัวร์โอเวอร์` | `French Press` / `Cold Brew` / `Ristretto` / `Pour-over` | `เมนูกาแฟสกัดเย็นอย่าง Cold Brew หรือชงด้วย French Press` |

**Rules of thumb:**
- **Naturalized everyday words are fine in Thai** (`ลาเต้`, `คาปูชิโน`, `อเมริกาโน`, `มอคค่า`), especially in consumer-facing prose, while specialist/niche foreign names (`Ristretto`, `Lungo`, `Doppio`, `Cortado`, `Breve`, `Espresso Base`) should stay in English.
- **Drop redundant default qualifiers:** Never translate English clarifying parentheses literally when the base term already implies it (`Espresso (Single)` → `Espresso` or `เอสเปรสโซ`, not `เอสเปรสโซ (ซิงเกิล)`).
- **Exception:** In strictly official/government Thai (`ภาษาราชการ`) or formal academic reports with strict style guides, follow the target institution's spelling policy (`ซอฟต์แวร์`, `ฐานข้อมูล`, `การทดสอบระบบ`).

---

## 3. Fixing Translationese & Passive Voice

1. **Passive Voice (`ถูก…โดย…`):**
   - *Bad:* `โปรเจกต์นี้ถูกดำเนินการโดยทีมพัฒนา และบั๊กถูกพบโดยระบบเทสต์`
   - *Good:* `ทีมพัฒนาทำ Project นี้ และระบบ Test เจอ Bug`
   *(Reserve `ถูก` for genuinely adverse or passive-focus cases like `ไฟล์ถูกลบ`, `ระบบถูกโจมตี`.)*
2. **Stacked Noun Phrases:**
   - *Bad:* `เครื่องมือที่มีประสิทธิภาพสูงซึ่งถูกออกแบบมาเพื่อการเพิ่มผลผลิตในการทำงานของคุณ`
   - *Good:* `เครื่องมือที่ช่วยให้ทำงานเสร็จไวขึ้น`
3. **Zero-Pronominalization (ละประธานตามบริบท):**
   - *Bad:* `เมื่อคุณต้องการตั้งค่า คุณสามารถกดปุ่มนี้ได้เลย เพราะมันช่วยให้คุณประหยัดเวลา`
   - *Good:* `อยากตั้งค่าเมื่อไหร่ กดปุ่มนี้ได้เลย ประหยัดเวลาขึ้นเยอะ`
4. **Rigid 3-Sentence AI Essay Formula:**
   - Avoid defaulting to `ตั้งแต่ A, B ไปจนถึง C` + `ยังช่วยลด… ทำให้…` + `อย่างไรก็ตาม… เพราะ…` every time you explain pros and cons. Break the symmetry and anchor in concrete examples.
5. **Literal Textbook / Dictionary UI Labels:**
   - Never translate English UI labels word-for-word into science-textbook Thai. Ask how a real Thai user would say it on a menu or app screen:
   - *Bad:* `ปริมาตรรวม` (*Total Volume*) / `เอกลักษณ์ทั่วโลก` (*Global Specialties*) / `เอสเปรสโซเบส` (*Espresso-based*)
   - *Good:* `ปริมาณต่อ 1 แก้ว` or `ขนาดแก้ว` / `เมนูดังทั่วโลก` / `Espresso Base` or `เมนูกาแฟช็อต`

---

## 4. Pronoun Matrix (สรรพนามตามบริบท)

| Context | First-person (ผู้เขียน) | Second-person (ผู้อ่าน) | Drop pronoun? |
|---|---|---|---|
| **แจ้งลูกค้า** | `ทางเรา` / `ทีมงาน` / `ผม` | `คุณลูกค้า` / `คุณ[ชื่อ]` | Yes, after first line |
| **เพื่อนสนิท** | `เรา` / (ละไว้) | `แก` / ชื่อเล่น / (ละไว้) | Yes, almost always |
| **ทางการ / ประกาศ** | `บริษัท` / `หน่วยงาน` / (ละไว้) | `ทุกท่าน` / `ผู้ใช้งาน` / (ละไว้) | Yes, prefer passive/noun |
| **สมัครงาน** | `ผม` / `ดิฉัน` | `ทางบริษัท` / `ทีม[ชื่อ]` | Yes, don't repeat every sentence |
| **อีเมลงาน** | `ผม` / `ทางเรา` / ชื่อเล่น (ในทีม) | `คุณ[ชื่อ]` / `พี่[ชื่อ]` | Yes, after greeting |
| **รายงาน** | (ละไว้) / `ผู้จัดทำ` / `คณะผู้วิจัย` | (ไม่มี) | Always omit `ผม/ฉัน/คุณ` |

---

## 5. Particle Discipline (`คะ / ค่ะ / ครับ / นะ`)

### `คะ` vs `ค่ะ` (Never mix these up)
- **`ค่ะ` (falling tone):** Statements, answers, polite acknowledgments, endings (`ขอบคุณค่ะ`, `ส่งไฟล์แล้วค่ะ`, `ได้ค่ะ`, `ไม่เป็นไรค่ะ`, `นะคะ`).
- **`คะ` (high tone):** Questions, calling out someone's name, gentle prompts (`ว่างไหมคะ`, `สะดวกช่วงไหนคะ`, `คุณเมย์คะ`, `รบกวนดูให้หน่อยนะคะ` — note: `นะ` + `คะ` = `นะคะ`, **never** `นะค่ะ`!).

### Anti-Spam Rule for Particles
- Do **not** append `ครับ` or `ค่ะ` to every single sentence or bullet point.
- Place polite particles at the greeting, the key request/answer, and the closing.
- Never use spoken particles (`ครับ`, `ค่ะ`, `นะ`, `จ้า`) inside formal announcements or academic/business reports.

---

## 6. Rhythm, Punctuation & Formatting Discipline

- **Avoid unnecessary parentheses `(…)`:** Integrate explanations inline (`ระบบ Cache ในหน่วยความจำอย่าง Redis` instead of `ระบบแคชในหน่วยความจำ (เช่น Redis)`, and `การแจ้งเตือนผิดพลาดหรือ False Positive` even when the user's prompt writes `เตือนผิดพลาด (False Positive)`). Keep parentheses only for dates, citations, or genuinely necessary codes.
- **Avoid AI-style `:` overuse in chat, prose, reports, and emails:** LLMs default to English `Label: value` patterns (`สรุป:`, `- **ข้อดี:** ...`, `1. คนกับสังคม: ...`) and redundant colons right after Thai linkers (`คือ:`, `เช่น:`, `เพราะ:`). Either put the heading on its own line without `:` or connect with Thai words (`คือ`, `อย่าง`, `เพราะ`, or plain spacing):
  - *Avoid:* `เหตุผลคือ: ระบบช้า` / `สิ่งที่ต้องแก้: ตรวจไฟล์ก่อนส่ง` / `- **ข้อดี:** ทำงานเร็วขึ้น` / `1. คนกับสังคม: ผู้ใช้น้ำจะรวมกลุ่ม...`
  - *Prefer:* `เหตุผลคือระบบช้า` / `สิ่งที่ต้องแก้คือตรวจไฟล์ก่อนส่ง` / `- ทำงานเร็วขึ้น` / `ด้านคนกับสังคม ผู้ใช้น้ำจะรวมกลุ่ม...`
  - *When `:` IS natural:* Times (`09:00 น.`), ratios (`1:2`, `16:9`), URLs/code/logs (`file:line`), and short key-value metadata/forms (`เรื่อง:`, `วันที่:`, `สถานที่:`).
- **Avoid quotation marks `"…"` around ordinary words:** Don't put quotes around normal words just for emphasis (`ความ "คุ้มค่า"` → `ความคุ้มค่า`).
- **Avoid forced symmetrical lists:** Do not start 3 consecutive sections with `ประการที่หนึ่ง / ประการที่สอง / ประการที่สาม`. Vary transitions naturally (`เรื่องแรก`, `ต่อมา`, `ส่วนอีกจุด`).
- **Factual integrity:** Never fabricate statistics, citations, dates, or quotes. If a detail is missing, omit it or ask the user.
