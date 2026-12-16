export const RRC_BOARDS_META = [
  {
    id: "all",
    name: "ภาพรวมทั้งเซิร์ฟเวอร์",
    shortName: "ทั้งหมด",
    icon: "🌐",
    accent: "#2563eb",
    roleSummary: "รวมทุก Resource ครบทั้ง 13 หมวด (84 โฟลเดอร์) — แยกหน้าที่ Por (UX/UI) · Syn (Backend/SQL/Perf) · Moomin (3D Asset & Model)"
  },
  {
    id: "por",
    name: "บอร์ด Por — UX / UI & Visual",
    shortName: "Por (UX/UI)",
    icon: "🎨",
    accent: "#ec4899",
    roleSummary: "หน้าที่หลัก Por: ออกแบบและพัฒนา UX/UI, HUD, Dynamic Core, เมนู, ไอเทม/ไอคอน, หน้าต่างโซน และประสบการณ์ผู้เล่น"
  },
  {
    id: "syn",
    name: "บอร์ด Syn — Backend, SQL & Performance",
    shortName: "Syn (Backend/SQL)",
    icon: "⚙️",
    accent: "#0ea5e9",
    roleSummary: "หน้าที่หลัก Syn: Backend, ฐานข้อมูล SQL (oxmysql), Security / Anti-Cheat, OneSync Performance, ระบบไฟต์, โทรศัพท์, ยานพาหนะ และโครงสร้างเซิร์ฟเวอร์"
  },
  {
    id: "moomin",
    name: "บอร์ด Moomin — 3D Asset & Model",
    shortName: "Moomin (3D/Model)",
    icon: "🧊",
    accent: "#ea580c",
    roleSummary: "หน้าที่หลัก Moomin: ปั้นและจัดการ 3D Assets, โมเดลอาวุธ/สกิน, พร็อพ, แมพ 3D, เสื้อผ้า/แฟชั่น/Ped, Texture และแอนิเมชันทั้งเซิร์ฟเวอร์"
  },
  {
    id: "coop",
    name: "บอร์ดงานร่วม — Team Co-op",
    shortName: "งานร่วม (Team)",
    icon: "🤝",
    accent: "#8b5cf6",
    roleSummary: "สคริปต์และระบบที่พัฒนาร่วมกันตั้งแต่ 2 คนขึ้นไป (Por · Syn · Moomin)"
  }
];

export const RRC_DEFAULT_BOARD = {
  boardTitle: "Reruncommu Dev Board",
  boardSubtitle: "แยกบอร์ดตามหน้าที่: Por (UX/UI) · Syn (Backend/SQL/Perf) · Moomin (3D Asset & Model)",
  activeBoard: "all",
  theme: "studio",
  compactMode: false,
  columns: [
    { id: "col-todo", title: "รอทำ / โฟลเดอร์ว่าง", emoji: "💡", accent: "#f59e0b" },
    { id: "col-doing", title: "กำลังพัฒนา / จุดเสี่ยง", emoji: "🛠️", accent: "#3b82f6" },
    { id: "col-test", title: "รอเทส / เก็บบั๊ก", emoji: "🧪", accent: "#a855f7" },
    { id: "col-done", title: "ทำเสร็จแล้ว", emoji: "✅", accent: "#10b981" }
  ],
  cards: [
    // =========================================================================
    // COLUMN 1: TODO / PLANNED / EMPTY SLOTS
    // =========================================================================
    {
      id: "card-todo-cloth-empty",
      columnId: "col-todo",
      owners: ["moomin", "por"],
      title: "โฟลเดอร์ชุดแฟชั่น, Ped & แอสเซ็ต 3D ที่ยังว่าง (9 หมวด)",
      description:
        "ตรวจสอบใน [PZ_Cloth] พบ 9 โฟลเดอร์โครงสร้างที่ยังไม่มีไฟล์ (0 ไฟล์) พร้อมสำหรับนำโมเดล 3D เสื้อผ้า/แฟชั่น/สีตา/Ped มาลง:\n• [Citizen_accessories], [Citizen_fm_clothes]\n• [DEV_clothes], [RRCommu_clothes]\n• [Fam_clothes], [Gang_clothes]\n• [eye_color], [ped], [skin_texture]",
      porRole: "เชื่อมรายการชุด/หมวดหมู่เข้ากับหน้าแต่งตัว RR_skin และทดสอบการแสดงผลในเมนู",
      synRole: "ตรวจสอบขนาดไฟล์สตรีมและหน่วยความจำฝั่ง Client ไม่ให้เกินโควต้าดาวน์โหลด",
      moominRole: "ปั้น/รีท็อป/แพ็กโมเดล 3D เสื้อผ้าหญิง, เครื่องประดับ, ชุดแก๊ง/แฟม/RRC/DEV, สีตา, Skin Texture และ Ped (.ydd/.ytd/.ymt)",
      commands: "ไม่มี (3D Clothing & Ped Stream Packs)",
      database: "ไม่มี (สตรีมไฟล์ .ydd / .ytd / .ymt / .meta)",
      perfSecurity: "บีบอัด Texture .ytd ไม่เกิน 16MB/ไฟล์ และคุมจำนวน Polygon ให้ลื่นตอนคนรวมตัวเยอะ",
      exports: "ทำงานร่วมกับ RR_skin & skinchanger",
      color: "yellow",
      category: "PZ_Cloth",
      resource: "[PZ_Cloth] (9 โฟลเดอร์ว่าง)",
      priority: "normal",
      pinned: false,
      rotation: -0.9,
      checklist: [
        { id: "ck-ce-1", text: "[Citizen_fm_clothes] & [Citizen_accessories]", done: false },
        { id: "ck-ce-2", text: "[Gang_clothes] & [Fam_clothes]", done: false },
        { id: "ck-ce-3", text: "[RRCommu_clothes] & [DEV_clothes]", done: false },
        { id: "ck-ce-4", text: "[eye_color], [skin_texture] & [ped]", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-todo-phone-disabled",
      columnId: "col-todo",
      owners: ["syn"],
      title: "syn_phone — แอปที่ปิดไว้ / รอเปิดใช้งานเพิ่ม",
      description:
        "โค้ดแอปใน Svelte 5 registry พร้อมอยู่แล้ว แต่ถูกปิดไว้ใน Config.EnabledApps / fxmanifest.lua:\n• twexa (X/Twitter) — ปิดอยู่ (มีคำสั่ง /xverify เตรียมไว้)\n• marketplace (Yellow Pages) — ปิดอยู่\n• maps (Leaflet tiles 40.92 MB / 1,367 ไฟล์) — ถอดออกจาก manifest เพื่อลดขนาดโหลด\n• mail & appstore (Third-party iframe SDK)",
      porRole: "ปรับแต่งธีม/ไอคอนแอปเพิ่มเติมหากเปิดใช้งาน",
      synRole: "เปิด App Gate ฝั่ง Server, ตั้งค่าตาราง SQL/Cloudflare R2 & WebRTC TURN และคุมขนาดโหลด maps",
      moominRole: "",
      commands: "/xverify <@username> [gold|blue] (สำหรับ twexa)",
      database: "phone_devices (MariaDB + JSON hybrid)",
      perfSecurity: "app_gate.lua ไม่ลงทะเบียน callback/timer ให้แอปที่ปิดอยู่ — ลดโหลด Server และลดขนาดดาวน์โหลด 40.92 MB",
      exports: "RegisterApp, UnregisterApp, SendMail",
      color: "lavender",
      category: "Syntax_Phone",
      resource: "[Syntax_Phone] / syn_phone",
      priority: "low",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-pd-1", text: "พิจารณาเปิด twexa (X/Twitter) & marketplace", done: false },
        { id: "ck-pd-2", text: "ตัดสินใจเรื่องแผนที่ maps (40.92 MB) หรือย้ายขึ้น CDN", done: false },
        { id: "ck-pd-3", text: "ตั้งค่า WebRTC TURN / Cloudflare R2 convar บนโปรดักชัน", done: false }
      ],
      updatedAt: "2026-12-16"
    },

    // =========================================================================
    // COLUMN 2: IN PROGRESS / CRITICAL AUDIT BLOCKERS
    // =========================================================================
    {
      id: "card-doing-vehicleshop",
      columnId: "col-doing",
      owners: ["syn"],
      title: "RR_vehicleshop v3.0 — แก้ 5 จุดเสี่ยง P0 Audit",
      description:
        "โชว์รูมรถ Svelte 5 + Tailwind v4 กล้องหมุน 3D รอบคัน (PDM 67 คัน / 11 หมวด, สต็อกจำกัด fmj/osiris/t20/monroe/ztype/dubsta3, โชว์รูมหมอ ambulance_car/helicopter, Test Drive $500 60 วิ ใน bucket 5000+src ที่ LSIA, ป้ายทะเบียน AAA 111)\n⚠️ พบรายงาน NO-GO (report/P0_REMAINING_RISKS.md) ที่ต้องแก้ก่อนเปิด syn_guard ENFORCE:\n• P0V-03: หลุดระหว่าง Plate.Reserve() เสี่ยงปั๊มรถฟรี\n• P0V-06/07: จบ Test Drive ไม่รอ RPC แล้ววาร์ป 2.1km โดยไม่มี AllowTeleport\n• SEC-02: restart syn_guard ข้าม SafeEvent ticket check\n• PERF-01: REPLACE(TRIM(plate)) ทำ Full Table Scan\n• BUG-06: ปุ่มคลิกขวา/ESC (177) เผลอยกเลิก Test Drive",
      porRole: "ตรวจสอบความสวยงาม UX/UI โชว์รูม 3D และการแสดงผลรูปรถจาก RR_vehicle_images",
      synRole: "แก้ 5 P0 Blockers, เพิ่ม SQL Index ทะเบียน, คุม SafeEvent Ticket กับ syn_guard และ Transaction ซื้อรถ",
      moominRole: "",
      commands: "เปิดที่จุด PDM (-33.7, -1102.0) / โชว์รูมหน่วยงานผ่าน OpenJobShop",
      database: "owned_vehicles (SQL — ต้องแก้ PERF-01 Full Table Scan)",
      perfSecurity: "SafeRPC 6 events ป้องกันด้วย syn_guard ticket + แยก Bucket 5000+src ตอน Test Drive",
      exports: "Client: GeneratePlate, OpenJobShop(shopId), IsBusy",
      color: "peach",
      category: "Syntex_Vehicle_Core",
      resource: "[Syntex_Vehicle_Core] / RR_vehicleshop",
      priority: "high",
      pinned: true,
      rotation: -0.7,
      checklist: [
        { id: "ck-vs-1", text: "ระบบโชว์รูม 67 คัน + Job Shop + Test Drive + ป้าย AAA 111", done: true },
        { id: "ck-vs-2", text: "แก้ P0V-03 (กันหลุดระหว่าง Plate.Reserve ปั๊มรถ)", done: false },
        { id: "ck-vs-3", text: "แก้ P0V-06/07 (WaitEndSession & EntityOwner == src)", done: false },
        { id: "ck-vs-4", text: "แก้ SEC-02 (syn_guard restart bypass) & PERF-01 (Index plate)", done: false },
        { id: "ck-vs-5", text: "แก้ BUG-06 (กันปุ่ม 177 ยกเลิก Test Drive โดยไม่ตั้งใจ)", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-doing-synguard",
      columnId: "col-doing",
      owners: ["syn"],
      title: "syn_guard v1.1 — Anti-Cheat (กำลัง Rollout DRY_RUN)",
      description:
        "Server-Authoritative Anti-Cheat ครบวงจร (provide 'syn-gatekeeper')\n• โหมด Rollout: ปัจจุบันค่าเริ่มต้น DRY_RUN (convar syn_guard_mode: DRY_RUN → KICK_ONLY → ENFORCE)\n• Trusted Bridge Allowlist 13 สคริปต์ (syn_damage, syn_watcher, RR_garage, PZ_Menu_Admin ฯลฯ)\n• Multi-Token Ban Store (MinHardwareTokenMatches=2, ปิด IP Ban กันร้านเน็ต, FailClosedOnDbUnavailable=true)\n• Risk Engine (Suspect 50 / CritSuppress 85 / Kick 110 / Ban 160, AutoBanDeterministicOnly)\n• OneSync Guards (Entity flood, Explosions, PtFx, Blacklist, Protected StateBags)\n• Movement/Combat Guard + SafeEvent Ticket + 25 Honeypots + Heartbeat FNV-1a ทุก 20 วิ + SAC Bridge",
      porRole: "",
      synRole: "ดูแล Architecture, SQL Ban Store, จูน Thresholds จาก Log DRY_RUN และเปิดโหมด ENFORCE ทั้งเซิร์ฟเวอร์",
      moominRole: "",
      commands: "/ac <status|mode|log|devtools|bypass|reloadace|profile|risk|ban|unban|clear>, /sac.status",
      database: "MariaDB: syn_guard_bans, syn_guard_logs, syn_guard_history",
      perfSecurity: "Movement Guard แบ่งตรวจ 1/10 ต่อติ๊ก, Webhook คิวเรทลิมิต, เก็บ Secret ไว้ใน Convar Server-only",
      exports: "Client: safeTrigger | Server: AllowHeal/Armor/Revive/Teleport/Invisible/Cam/Weapon, SetCarried, RegisterServerEntity, AddBan, protectEvent",
      color: "sky",
      category: "ALL_StartUp",
      resource: "[ALL_StartUp] / syn_guard",
      priority: "high",
      pinned: true,
      rotation: 0.9,
      checklist: [
        { id: "ck-sg-1", text: "Risk Engine, Ban Store, OneSync/Combat/Movement Guards", done: true },
        { id: "ck-sg-2", text: "SafeEvent Ticket + 25 Honeypots + Heartbeat + SAC Bridge", done: true },
        { id: "ck-sg-3", text: "เก็บ Log ตรวจสอบ False Positive ในโหมด DRY_RUN", done: false },
        { id: "ck-sg-4", text: "สลับโหมด KICK_ONLY → ENFORCE เมื่อผ่านเกณฑ์", done: false }
      ],
      updatedAt: "2026-12-16"
    },

    // =========================================================================
    // COLUMN 3: TESTING & FIX
    // =========================================================================
    {
      id: "card-test-garage",
      columnId: "col-test",
      owners: ["por", "syn", "moomin"],
      title: "RR_garage v1.0 — UX/UI ใหม่, พร็อพ 3D & Startup Watchdog Fix",
      description:
        "ระบบการาจ, พาวด์สาธารณะ/หน่วยงาน และระบบยึดรถหลายหน่วยงาน (Svelte 5 + TypeScript + Tailwind v4)\n• โซนเปิดใช้งาน: legion_square, sandy_shores, paleto_bay, land_orange, vinewood_temp, public_pound_car, agency_hub/mrpd/pillbox/bennys + helipad + job_pound + agency_impound\n• ฟีเจอร์: Spawn Ghost Mode กันรถซ้อน, Prop 3D rr_garage_pad, จำความเสียหายเครื่อง/ยาง/คราบ, ซ่อมรถ ($100-$1500), ส่งการาจ ($750), พาวด์ ($500/$250), ตั้งชื่อรถ/รายการโปรด, ยึดรถเข้ากองทุน society_*\n• เพิ่งอัปเดต UX/UI + แก้รองรับ callable table MySQL.ready ใน startup watchdog (952b1c0)",
      porRole: "ปรับปรุง UX/UI การาจ Svelte 5, การแสดงผลการ์ดรถ/สถานะ และตำแหน่งวางจุดเบิก",
      synRole: "Backend SafeRPC 11 ตัว, SQL Migration (rr_garage_impounds), RAM Cache 30s TTL และแก้ MySQL.ready Startup Watchdog",
      moominRole: "โมเดลพร็อพ 3D แท่นโฮโลแกรมจุดเบิกรถ (rr_garage_pad.ydr) และตรวจสอบการแสดงผลพร็อพในแต่ละจุดการาจ",
      commands: "/impoundveh (เมนูยึดรถหน่วยงาน), /rr_garage_diag [check|status|cache|plate|player]",
      database: "owned_vehicles (extended) + rr_garage_impounds (Composite Indexes)",
      perfSecurity: "RAM Cache 30s TTL, Props cap 16KB, AllowClientPerfMods=false กันแต่งรถปลอม, Boot reset convar-guarded",
      exports: "Server: RunDiagnostics, InvalidatePlayerCache, InvalidatePlateCache, IsVehicleActive, ForcePoundVehicle | Client: RefreshBlips",
      color: "peach",
      category: "Syntex_Vehicle_Core",
      resource: "[Syntex_Vehicle_Core] / RR_garage",
      priority: "high",
      pinned: true,
      rotation: 0.8,
      checklist: [
        { id: "ck-rg-1", text: "Svelte 5 UX/UI + SafeRPC 11 ตัว + RAM Cache (30s TTL)", done: true },
        { id: "ck-rg-2", text: "แก้ MySQL.ready callable table ใน startup watchdog (952b1c0)", done: true },
        { id: "ck-rg-3", text: "เทสเปิด-ปิดเซิร์ฟเวอร์ (boot reset) + เบิก/เก็บ/พาวด์/ยึดรถจริง", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-test-skinzone",
      columnId: "col-test",
      owners: ["por", "syn", "moomin"],
      title: "PZ_Skinzone v1.0 — สนามเทสอาวุธ & สกิน (Trial API)",
      description:
        "สนามทดสอบอาวุธและสกินบนแท่นลอยฟ้าใน Routing Bucket 60 (แยกจาก Warzone)\n• NPC หน้าทางเข้า (-330.10, -979.65) กด [E] เข้าโซน (เช็คระยะฝั่ง Server 15m)\n• หุ่นซ้อม 4 ตัว (Client-local, เกิดใหม่ 2.5 วิ): Dummy #1–#3 (200 HP) + Gun Test Bot (500 HP ไม่แช่แข็ง) พร้อมตัวเลข HP 3D\n• อาวุธเทส 9 ชนิด + 12 สกิน Classic/Tier + ดึงแพ็กสกินสดจาก RRC_Skin_Core (Trial Skin ไม่แก้ SQL, ลบอาวุธทดลองอัตโนมัติเมื่อออก)\n• ป้องกัน Stealth Kill อาวุธทื่อ (PRF 438/457)",
      porRole: "ออกแบบ PZ-Skinzone-UI (Warzone SVG + 6 เสียง Sci-Fi), ตั้งค่าหุ่นซ้อม 4 ตัว และรายการอาวุธ/สกินเทส",
      synRole: "แยก Routing Bucket 60, Server Distance Check 15m, เก็บ/ลบอาวุธทดลองตอนออก/หลุดเกม และเชื่อม syn_guard",
      moominRole: "โมเดล 3D สนามลอยฟ้าและสกินอาวุธทั้งหมดที่นำมาทดลองตี/ยิงกับหุ่นซ้อมในโซน",
      commands: "[E] เข้าโซนที่ NPC | [K] (/skinzone_menu) เปิดเมนูในโซน",
      database: "ไม่แก้ SQL (ใช้ Trial Skin API ชั่วคราว + TrialWeapons ใน RAM)",
      perfSecurity: "หุ่นซ้อมเป็น Client-local (0 Network Entity), แยก Bucket 60 ขาดจากเมืองและ Warzone",
      exports: "Client: IsInSkinzone, OpenSkinzoneMenu, CloseSkinzoneMenu | Server: IsPlayerInSkinzone",
      color: "pink",
      category: "RRC_Zone",
      resource: "[RRC_Zone] / PZ_Skinzone",
      priority: "normal",
      pinned: false,
      rotation: -1.0,
      checklist: [
        { id: "ck-sz-1", text: "เชื่อม Trial Skin API (ApplyTrialSkin / ClearTrialSkins)", done: true },
        { id: "ck-sz-2", text: "หุ่นซ้อม 4 ตัว + ลบอาวุธทดลองตอนออก/หลุด", done: true },
        { id: "ck-sz-3", text: "เพิ่มพิกัด skinzone_lobby ใน PZ_Teleport_Core Position (ปัจจุบันใช้ fallback)", done: false }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-test-scoreboard",
      columnId: "col-test",
      owners: ["por"],
      title: "PZ_ScoreBoard — แก้บั๊กเบอร์โทร 99999 & รูปโปรไฟล์",
      description:
        "การ์ดข้อมูลผู้เล่นแบบ Overlay กดปุ่ม [DELETE] (คำสั่ง SSB) โชว์รูป Steam Avatar (จาก PZ_UserProfiles), ชื่อ Steam, Server ID, จำนวนคนออนไลน์ (GlobalState.playerCount)\n• มี Cache 5 นาที + ไม่ยิง RPC ตอนปิด (Zero-RPC Toggle-OFF)\n⚠️ จุดที่พบในโค้ดรอแก้:\n• numPhone ถูกฮาร์ดโค้ดไว้เป็น 99999 (ยังไม่ดึงจาก syn_phone)\n• Fallback avatar ชี้ผิดไปที่ 'img/Profile-RRC.png' (ไฟล์จริงคือ 'PZ-Img/Profile-RRC.png')\n• Server ส่ง job มาแต่ UI ยังไม่แสดง + ตัวแปร size ย่อฟอนต์ชื่อยาวแล้วไม่รีเซ็ตกลับ 2.4",
      porRole: "แก้ UI/JS การ์ด ScoreBoard, แก้ path รูป fallback เป็น PZ-Img/Profile-RRC.png และรีเซ็ตขนาดฟอนต์",
      synRole: "ช่วยส่งเบอร์โทรจริงจาก syn_phone:GetPhoneNumber เข้า cache ฝั่ง Server",
      moominRole: "",
      commands: "[DELETE] (คำสั่ง SSB) เปิด/ปิด ScoreBoard",
      database: "ไม่มี (RAM Cache 5 นาที + GlobalState.playerCount)",
      perfSecurity: "Debounce 420ms, Rate-limit 5 วิฝั่ง Server, Zero-RPC ตอนปิดหน้าจอ",
      exports: "Events: scoreboard:requestProfileData, scoreboard:updateNUI",
      color: "yellow",
      category: "PZ_System",
      resource: "[PZ_System] / PZ_ScoreBoard",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-sb-1", text: "UI การ์ด + ปุ่ม DELETE + Cache Steam Avatar 5 นาที", done: true },
        { id: "ck-sb-2", text: "แก้ path รูป fallback เป็น PZ-Img/Profile-RRC.png", done: false },
        { id: "ck-sb-3", text: "เชื่อมเบอร์โทรจริงจาก syn_phone แทน 99999 & รีเซ็ต font size", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-test-menu-player",
      columnId: "col-test",
      owners: ["por", "syn"],
      title: "PZ_Menu_Player v1.0 — เมนูเสื้อผ้า & ตั้งค่า HUD",
      description:
        "เมนูผู้เล่นกด [F5] (/syn_menu) ดีไซน์คู่กับ PZ_Menu_Admin แบ่ง 2 แท็บ:\n• Clothes: ถอด/ใส่ชุดและพร็อพ 13 ชิ้น (หมวก, แว่น, ต่างหู, นาฬิกา, สร้อยข้อมือ, หน้ากาก, เสื้อ, กางเกง, รองเท้า, กระเป๋า, เกราะ, คอ, ถุงมือ) พร้อมแอนิเมชัน + ปุ่มเปิด /skin me, Reset All, Reload Skin\n• Setting: สวิตช์เปิด-ปิด HUD 13 รายการ (HealthBar, Info, Dynamic Island 9 ช่อง, XL Mode, UI Sound) เก็บใน localStorage\n⚠️ จุดเก็บงาน: ค่าที่เซฟใน localStorage ยังไม่ได้สั่ง apply อัตโนมัติตอนผู้เล่นเพิ่งเข้าเซิร์ฟ",
      porRole: "ออกแบบ UX/UI เมนูผู้เล่น, สวิตช์ HUD 13 ตัว, เสียง Sci-Fi และเพิ่ม auto-apply ตอนโหลดเข้าเซิร์ฟ",
      synRole: "วางโครง ox_lib callback (pz_menu_player:getPlayerInfo) และการเชื่อมต่อสคริปต์ HUD",
      moominRole: "",
      commands: "[F5] (pz_menu_player), /syn_menu | ปิดด้วย [ESC]",
      database: "localStorage (pz_menu_player_settings_v1) ฝั่งเบราว์เซอร์ NUI",
      perfSecurity: "ใช้ RegisterKeyMapping 0.00ms Idle, ดึงข้อมูลอาชีพผ่าน lib.callback",
      exports: "เชื่อม PZ_HealthBar_Core, PZ_Information_Core, PZ_Dynamic_Island, RR_skin",
      color: "sky",
      category: "PZ_Menu",
      resource: "[PZ_Menu] / PZ_Menu_Player",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-mp-1", text: "แท็บ Clothes 13 ชิ้น + ท่าทางถอด/ใส่ + Reload Skin", done: true },
        { id: "ck-mp-2", text: "แท็บ Setting 13 สวิตช์เชื่อม HUD ครบ + เสียง Sci-Fi", done: true },
        { id: "ck-mp-3", text: "Auto-apply ค่า HUD จาก localStorage ตอนโหลดเข้าเซิร์ฟ", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-test-healthstate",
      columnId: "col-test",
      owners: ["syn"],
      title: "syn_healthstate v1.0 — แยกเลือด/เกราะตามโหมด",
      description:
        "ระบบ Server-Authoritative แยกสถานะ HP/Armor ระหว่างเมืองหลักกับโหมดพิเศษ (warzone, arena, event, training)\n• Snapshot เลือด/เกราะเมืองลง Server KVP (TTL 24 ชม.) → เข้าโหมดด้วย sessionId + one-time nonce ACK → คืนเลือด/เกราะเดิมเป๊ะตอนออกหรือหลุดเข้าใหม่\n• ปิด Client exports (คืน ERR_UNAUTHORIZED) บังคับเรียกผ่าน Server Export เท่านั้น\n⚠️ จุดรอแก้: constants.lua ขาด ERR_PLAYER_NOT_FOUND (server/main.lua อ้างใช้ 3 จุด) และใน RRC_Warzone ยังตั้ง WarzoneHealth.enabled = false",
      porRole: "",
      synRole: "แก้ ERR_PLAYER_NOT_FOUND ใน shared/constants.lua และทดสอบเปิดใช้งานใน RRC_Warzone",
      moominRole: "",
      commands: "ไม่มี (ควบคุมผ่าน Server Exports เท่านั้น)",
      database: "Server KVP (TTL 86400s สำหรับกู้คืนตอนหลุดเกม)",
      perfSecurity: "Nonce-verified ACK 5s, Rate-limit 300ms, บล็อก Client-side transitions 100%",
      exports: "Server: EnterMode, ExitMode, IsInMode, GetCurrentMode, GetSavedState, ForceRestore",
      color: "lavender",
      category: "Syntax_Combat",
      resource: "[Syntax_Combat] / syn_healthstate",
      priority: "normal",
      pinned: false,
      rotation: 0.9,
      checklist: [
        { id: "ck-hs-1", text: "State machine + Nonce ACK + KVP Snapshot Recovery", done: true },
        { id: "ck-hs-2", text: "เพิ่ม ERR_PLAYER_NOT_FOUND ใน shared/constants.lua", done: false },
        { id: "ck-hs-3", text: "เทสเปิดใช้งาน WarzoneHealth.enabled = true ใน RRC_Warzone", done: false }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-test-combatguard-minimap",
      columnId: "col-test",
      owners: ["syn"],
      title: "เก็บงานย่อย: syn_combatguard, syn_minimap, syn_loading",
      description:
        "รวม 3 จุดเก็บรายละเอียดที่พบจากการไล่อ่านโค้ด:\n1. syn_combatguard: กันสแปม/มาโคร Spacebar หลบเมลี (กดค้าง ≥6 วิ หรือรัวย้ำ ≥6 ครั้ง/2 วิ → ล็อกตี 6 วิ + ส่ง syn_guard) — ข้อความแจ้งเตือนยังเขียนว่า '3 seconds' ทั้งที่ล็อกจริง 6000ms\n2. syn_minimap: มินิแมพขอบมน + ซูมตามความเร็ว (1000→1050) — ไฟล์ frontend.xml (35KB) ยังไม่ใส่ใน fxmanifest และอ้างหา stream/syn_minimap.png ที่ไม่มี + ซ้อน SETUP_HEALTH_ARMOUR กับ syn_hideradar\n3. syn_loading: หน้าโหลดวิดีโอ + เพลง (Space ปิดเสียง, /closeloading) — มีไฟล์สื่อเก่า ~19 MB ใน asset/vid/ ที่ไม่ได้ใช้งาน",
      porRole: "ช่วยตรวจความเรียบร้อยหน้าโหลดวิดีโอและกรอบมินิแมพหากต้องการปรับดีไซน์",
      synRole: "แก้ข้อความ syn_combatguard, จัดการ frontend.xml/.png ของ syn_minimap และลบไฟล์เก่า 19MB ใน syn_loading",
      moominRole: "",
      commands: "/closeloading (ปิดหน้าโหลดฉุกเฉิน), [Space] ปิดเสียงหน้าโหลด",
      database: "ไม่มี (Client-side & Server weaponDamageEvent lockout)",
      perfSecurity: "ลบไฟล์สื่อเก่า 19MB ช่วยให้ผู้เล่นโหลดเข้าเซิร์ฟไวขึ้น, syn_combatguard O(1) fast-path ฝั่ง Server",
      exports: "syn_combatguard ส่ง violation เข้า syn_guard (combatguard_lockout_bypass / dodge_macro_abuse)",
      color: "mint",
      category: "Syntex_System",
      resource: "syn_combatguard / syn_minimap / syn_loading",
      priority: "low",
      pinned: false,
      rotation: -0.8,
      checklist: [
        { id: "ck-cu-1", text: "syn_combatguard: แก้ข้อความแจ้งเตือน 3s → 6s ให้ตรงกับ LockoutDurationMs", done: false },
        { id: "ck-cu-2", text: "syn_minimap: เช็ค frontend.xml, ลบเรียก .png ที่ไม่มี & ลดซ้อน syn_hideradar", done: false },
        { id: "ck-cu-3", text: "syn_loading: ลบไฟล์สื่อไม่ได้ใช้ ~19 MB ใน asset/vid/ ลดขนาดดาวน์โหลด", done: false }
      ],
      updatedAt: "2026-12-16"
    },

    // =========================================================================
    // COLUMN 4: DONE — DEEP RESOURCE-BY-RESOURCE
    // =========================================================================

    // --- [PZ_Dynamic_Core] ---
    {
      id: "card-done-dynamic-island",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_Dynamic_Island — แถบ Island เข็มทิศ, สไลด์ & ประกาศ",
      description:
        "แถบ Dynamic Island ด้านบนกลางจอ ปรับขนาดอัตโนมัติ 7 ระดับ (hidden/a/s/m/l1/l2/xl)\n• เข็มทิศ 360° ตามมุมกล้อง (อัปเดตเมื่อเปลี่ยน ≥0.15°, 16ms/50ms/250ms)\n• ระบบย่อ (แทน Control 36) + สไลด์ยุทธวิธี (กด Shift+H แรงส่ง 12.8 + วงกลมนับคูลดาวน์ 7 วิ)\n• ประกาศวิ่ง Marquee 10 วิ รองรับ 5 บทบาทพร้อมโลโก้ SVG: SV (เซิร์ฟ), AD (แอดมิน), CC (สภา), PD (ตำรวจ), MD (หมอ)",
      porRole: "ออกแบบ SVG Library 133KB, แอนิเมชันยืดหด 7 สถานะ, เข็มทิศ, วงกลมสไลด์ และป้ายประกาศ 5 Role",
      synRole: "เชื่อมประกาศแอดมินจาก PZ_Menu_Admin และเช็คเฟรมเรตการอัปเดตเข็มทิศ",
      moominRole: "",
      commands: "[Shift+H] สไลด์ยุทธวิธี (คูลดาวน์ 7 วิ) | ย่อตัวแทน Control 36",
      database: "ไม่มี (Client HUD + NUI ล้วน)",
      perfSecurity: "ส่ง NUI เฉพาะเมื่อองศาเปลี่ยน ≥0.15° (16ms active / 50ms idle / 250ms XL)",
      exports: "Client: toggleUI(type, state), TextNoti(role, text), XL(state)",
      color: "yellow",
      category: "PZ_Dynamic_Core",
      resource: "[PZ_Dynamic_Core] / PZ_Dynamic_Island",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-di-1", text: "Dynamic Sizing 7 สถานะ + SVG Library 133KB", done: true },
        { id: "ck-di-2", text: "เข็มทิศ 360° + ย่อ/สไลด์ Shift+H คูลดาวน์ 7 วิ", done: true },
        { id: "ck-di-3", text: "ประกาศ 5 Role (SV/AD/CC/PD/MD) เชื่อม PZ_Menu_Admin", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-healthbar",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_HealthBar_Core — แถบเลือด เกราะ สตามินา อาหาร น้ำ ดำน้ำ",
      description:
        "HUD สถานะร่างกายครบชุด (SVG 28KB, สเกลตาม 2560px)\n• แสดง HP, Armor, Sprint Stamina, อาหาร (hunger), น้ำ (thirst/brain) และวงกลมออกซิเจนใต้น้ำ (Dive โผล่เฉพาะตอน 0 < DIVE < 100)\n• Adaptive Polling Loop: 200ms ตอนค่าเปลี่ยน → หลับ 500ms หลังนิ่ง 30 วิ ส่ง NUI เฉพาะตอนค่าเปลี่ยน\n• รับค่าจาก esx_status:onTick",
      porRole: "ออกแบบ SVG แถบเลือด/เกราะ/วงกลมสถานะ และระบบสเกล 2560px",
      synRole: "ปรับ Adaptive Polling 200ms/500ms + หยุด Lua thread เมื่อซ่อน UI",
      moominRole: "",
      commands: "เปิด/ปิดได้ผ่าน PZ_Menu_Player [F5]",
      database: "ไม่มี (รับค่าสดจาก ped & esx_status:onTick)",
      perfSecurity: "Delta-only NUI update + Adaptive sleep 500ms + หยุด thread เมื่อปิด UI",
      exports: "Client: toggleUI(state)",
      color: "mint",
      category: "PZ_Dynamic_Core",
      resource: "[PZ_Dynamic_Core] / PZ_HealthBar_Core",
      priority: "normal",
      pinned: false,
      rotation: -0.9,
      checklist: [
        { id: "ck-hb-1", text: "แถบ HP / Armor + วงกลม Stamina / Food / Brain / Dive", done: true },
        { id: "ck-hb-2", text: "Adaptive Polling 200ms/500ms + หยุดลูปเมื่อซ่อน UI", done: true },
        { id: "ck-hb-3", text: "เชื่อม esx_status:onTick & PZ_Menu_Player", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-info-core",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_Information_Core — โลโก้ ID เวลา & ระยะไมค์ 3D",
      description:
        "HUD มุมขวาบนแสดงโลโก้ RRC_Logo.png, ป้าย Server ID (ยืดขนาดตามจำนวนหลัก), วันเวลาจริง (อัปเดตทุก 10 วิ), ช่องนับ 4 Role และระบบแสดงระยะเสียงพูด\n• ระยะเสียง 3 ระดับ: 2.5m (Whisper) / 8.0m (Normal) / 20.0m (Shouting) + แถบคลื่นเสียงตอนพูด\n• วงกลม 3D ใต้เท้า (soundrangetexture.ytd / micmarkerg) 0.00ms ตอนไม่ได้กด เคลื่อนไหวแบบ smooth exponential ease-out\n• เชื่อม pma-voice อัตโนมัติ (และมีโหมด fallback ปุ่ม Z/N/ALT + syn_phone)",
      porRole: "ออกแบบ HUD โลโก้/ID/เวลา/คลื่นเสียง และ Texture วงกลมไมค์ 3D",
      synRole: "เชื่อม pma-voice (custom_mumble_compat) และทำ 3D Marker แบบ 0.00ms Idle",
      moominRole: "",
      commands: "[Z] สลับระยะไมค์ (ควบคุมโดย pma-voice / fallback ในตัว)",
      database: "ไม่มี (Client HUD + Streamed YTD)",
      perfSecurity: "On-demand 3D Marker (0.00ms เมื่อไม่ได้ปรับระยะไมค์), อัปเดตเวลาทุก 10 วิ",
      exports: "Client: toggleUI, updateRole(r1..r4), SetVoiceRange, SetTalkingState",
      color: "sky",
      category: "PZ_Dynamic_Core",
      resource: "[PZ_Dynamic_Core] / PZ_Information_Core",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-ic-1", text: "โลโก้ RRC + Dynamic Server ID + วันเวลา + 4 Role Slots", done: true },
        { id: "ck-ic-2", text: "Voice HUD + วงกลม 3D ใต้เท้าแบบ 0.00ms Idle", done: true },
        { id: "ck-ic-3", text: "ซิงค์อัตโนมัติกับ pma-voice (custom_mumble_compat)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-inventory",
      columnId: "col-done",
      owners: ["por", "syn"],
      title: "PZ_Inventory_Core — กระเป๋า ฮอตบาร์ กุญแจรถ & สิทธิ์อาวุธ",
      description:
        "ระบบกระเป๋าหลัก ESX แบบ Server-Authoritative พร้อม Delta Sync และ KVP Cache\n• 8 หมวด (All, Fighting, Food, Farm, Clothes, Illegal, Vehicle, Fashion) + เรียงลำดับ Favorite → เงิน/บัตร → หมวด → อาวุธพิเศษ → ลำดับใน PZ_Item_Core\n• Hotbar สูงสุด 5 ชุด × 9 ช่อง (กด [TAB] สลับชุด, [1-9] กดใช้, [T]/[F2] เปิดกระเป๋า) เก็บใน FiveM KVP\n• เมนู USE / GIVE (เลือก ID หรือระยะ 2.5m) / DROP / SKIN (เปิด RRC_Skin_Core) / ป้อนเงิน / สวิตช์เปิด-ปิดรับของ\n• กุญแจรถ (carkey_<plate>) เชื่อม RR_vehicle_lock ครบ (ใช้ล็อก/ให้/ทิ้ง)\n• ตรวจสิทธิ์ถืออาวุธฝั่ง Server (Allowed / Warzone / Admin / Job) + ท่าชัก/เก็บอาวุธ",
      porRole: "ออกแบบ UX/UI กระเป๋า, ลากวาง Hotbar 5×9, SVG ไอคอน/Hover, เสียง Sci-Fi 6 แบบ และหน้าเมนู USE/GIVE/DROP",
      synRole: "Backend Delta Sync 100ms, LatentEvent 64KB/s, ตรวจสิทธิ์อาวุธฝั่ง Server, เชื่อม RR_vehicle_lock และกันปั๊ม/เรทลิมิต",
      moominRole: "",
      commands: "[T] / [F2] เปิดกระเป๋า | [TAB] สลับชุด Hotbar | [1–9] กดใช้ช่อง Hotbar",
      database: "ESX Inventory + Client KVP (PZ_Inventory_Saved_Cache) + RAM ReceiveToggle",
      perfSecurity: "Coalesced Delta Sync 100ms, Rate-limit 300ms, เช็คคนตาย/ใส่กุญแจมือ/Bucket เดียวกัน, จำกัดจำนวนให้ 10k ไอเทม / 100M เงิน",
      exports: "Client: toggleUI, hsmode, hsset, hscard, OnSkinMenuClosed | Server: RefreshInventory",
      color: "peach",
      category: "PZ_Dynamic_Core",
      resource: "[PZ_Dynamic_Core] / PZ_Inventory_Core",
      priority: "normal",
      pinned: false,
      rotation: -0.7,
      checklist: [
        { id: "ck-inv-1", text: "กระเป๋า 8 หมวด + Hotbar 5 ชุด × 9 ช่อง + KVP Cache", done: true },
        { id: "ck-inv-2", text: "ระบบชักอาวุธ + สวมสกินอัตโนมัติ + ตรวจสิทธิ์อาวุธฝั่ง Server", done: true },
        { id: "ck-inv-3", text: "กุญแจรถ RR_vehicle_lock + Delta Sync 100ms + Anti-Exploit", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-noti-progress",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_Noti_Progress — แถบโหลด Action & /clearprop",
      description:
        "แถบโหลด Progress Bar (provides 'syn_progbar') ทำงานแทน syn_progbar ได้ทันที\n• 2 รูปแบบ: ProgressMini (160px เรียงข้างตัวละคร) และ ProgressLong (555px แถบยาวด้านล่าง เลือกอัตโนมัติเมื่อใช้ aed / aed_warzone / aed_agency)\n• ดึงไอคอนจาก PZ_Item_Core/Img/*.png + รองรับยกเลิกด้วย [X] หรือ [ESC] + Safety Deadline (+2 วิ กันค้าง)\n• คำสั่ง /clearprop ลบพร็อพติดตัว (คูลดาวน์ 5 วิ, กันใช้ตอนตาย/ถูกใส่กุญแจมือ/กำลังสู้/กำลังโหลด)",
      porRole: "ออกแบบ ProgressMini & ProgressLong SVG และเชื่อมไอคอน PZ_Item_Core",
      synRole: "เสริม Safety Deadline กันค้าง, Anti-Abuse Guard บน /clearprop และ syn_progbar compat",
      moominRole: "",
      commands: "/clearprop | [X] หรือ [ESC] ยกเลิกแถบโหลด",
      database: "ไม่มี (Client NUI + requestAnimationFrame)",
      perfSecurity: "รองรับหลายแถบพร้อมกัน (Map), Safety Timeout +2000ms ป้องกันสคริปต์ค้าง",
      exports: "Client: Progress(data) + compat __cfx_export_syn_progbar_Progress",
      color: "lavender",
      category: "PZ_Dynamic_Core",
      resource: "[PZ_Dynamic_Core] / PZ_Noti_Progress",
      priority: "normal",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-np-1", text: "แถบ Mini & Long (AED) + ไอคอนจาก PZ_Item_Core", done: true },
        { id: "ck-np-2", text: "รองรับยกเลิก X/ESC + Safety Timeout + syn_progbar compat", done: true },
        { id: "ck-np-3", text: "คำสั่ง /clearprop พร้อม Anti-Abuse Guard", done: true }
      ],
      updatedAt: "2026-12-16"
    },

    // --- [PZ_Menu] ---
    {
      id: "card-done-menu-admin",
      columnId: "col-done",
      owners: ["por", "syn"],
      title: "PZ_Menu_Admin v1.0 — เมนูแอดมิน 9 โมดูลครบวงจร",
      description:
        "แผงควบคุมแอดมินกด [F6] หรือ /admin (สิทธิ์ ACE command หรือ admin/superadmin/owner/dev) พร้อม Server Authorize + แจ้ง syn_guard Allow* อัตโนมัติทุกคำสั่ง\n1. Self (NoClip/God/Invis/3D IDs/Heal/Revive All) | 2. Players (ค้นหาแบ่งหน้า 35/หน้า, Spectate สลับ Bucket, Ban ลง syn_guard_bans, Troll)\n3. Give / 4. Delete (เสก/ลบหลายชิ้น: 31 อาวุธ, ไอเทม, เงิน 3 บัญชี, สกินอาวุธ)\n5. Car Spawn (24 คัน + แต่งเต็ม/บูสต์) | 6. Weather/Time (เชื่อม syn_wcc)\n7. Teleport (110 จุด + Waypoint + สลับ World) | 8. Server (Clear Area 5–250m, ประกาศ Dynamic Island, จัดการ Resource)\n9. Export Runner (Server Allowlist + Audit Log)",
      porRole: "ออกแบบ UI เมนูแอดมิน 9 แท็บ (JS 116KB), UX เลือกเสก/ลบหลายชิ้น และเสียง Sci-Fi",
      synRole: "Server Authorization, syn_guard Allow* & AddBan Bridge, Batched SQL syn_weapon_skins (15s Cache), Allowlist Export Runner",
      moominRole: "",
      commands: "[F6] / /admin | /pz_admin_refresh_items (รีเฟรชแคชไอเทม)",
      database: "อ่าน syn_weapon_skins (oxmysql 15s cache) + เขียนแบนผ่าน syn_guard_bans",
      perfSecurity: "แชร์ตาราง Static 0 wire bytes, แบ่งหน้า 35 คน/หน้า, ทุกคำสั่งฝั่ง Client ต้องขอ authorize ฝั่ง Server",
      exports: "เรียกใช้งานและเชื่อม Export ของสคริปต์ทั้งเซิร์ฟเวอร์กว่า 20 ตัว (มี Static Allowlist)",
      color: "pink",
      category: "PZ_Menu",
      resource: "[PZ_Menu] / PZ_Menu_Admin",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-ma-1", text: "ครบ 9 โมดูล (Self/Players/Give/Delete/Car/Weather/TP/Server/Export)", done: true },
        { id: "ck-ma-2", text: "Authorize ฝั่ง Server + เชื่อม syn_guard (Allow* & AddBan)", done: true },
        { id: "ck-ma-3", text: "แก้ minor config: PZ_Inventory_Core:hsmode จาก bool เป็นเลข 1–3", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-menu-command",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_menu_command v2.0 — แชท & คำสั่ง Svelte 5 (Command-Only)",
      description:
        "ระบบแชทและช่องพิมพ์คำสั่ง Svelte 5 + TypeScript + Vite 6 (provides 'chat') ตั้งเป็นโหมด Command-Only (EnableNormalChat = false)\n• ปุ่มลัด: [/] (SLASH) เปิดช่องพิมพ์คำสั่ง (เว้นปุ่ม T ให้ PZ_Inventory_Core)\n• กรองเฉพาะหมวดที่อนุญาต (indragrum = true, ซ่อน log ขยะ)\n• Auto Command Discovery แบบตรวจ ACE จริง แคชตามกลุ่มส่งผ่าน LatentEvent + Autocomplete ไฮไลต์พารามิเตอร์ + ประวัติคำสั่ง 50 รายการ + โหมดซ่อน/ปักหมุด + กัน XSS & สแปม (600ms)",
      porRole: "ปรับแต่งหน้าตา/สีช่องพิมพ์คำสั่งเพิ่มเติมได้ตามธีมเซิร์ฟ",
      synRole: "พัฒนา Svelte 5 chat replacement, ระบบ ACE Command Cache, LatentEvent Sync, Anti-Spam และ Proximity Chat ผ่าน rrc_spatial",
      moominRole: "",
      commands: "[/] (SLASH) เปิดช่องพิมพ์คำสั่ง",
      database: "localStorage (ประวัติคำสั่ง 50 รายการ & โหมดแสดงผล)",
      perfSecurity: "แคชคำสั่งตามกลุ่ม ACE ส่งผ่าน LatentEvent 64KB/s, Rate-limit 600ms, XSS-safe parser",
      exports: "Server: addMessage(target, message), clear(target) + FiveM standard chat events",
      color: "sky",
      category: "PZ_Menu",
      resource: "[PZ_Menu] / syn_menu_command",
      priority: "normal",
      pinned: false,
      rotation: 0.9,
      checklist: [
        { id: "ck-mc-1", text: "Svelte 5 UI + Autocomplete ตรวจสิทธิ์ ACE + ประวัติ 50 คำสั่ง", done: true },
        { id: "ck-mc-2", text: "Command-Only Mode + กรองหมวด Indragrum + Anti-Spam 600ms", done: true },
        { id: "ck-mc-3", text: "รองรับ Proximity Chat ผ่าน rrc_spatial (ปิดไว้เป็นค่าเริ่มต้น)", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [PZ_System] ---
    {
      id: "card-done-teleport",
      columnId: "col-done",
      owners: ["por", "syn"],
      title: "PZ_Teleport_Core — ระบบ World/Bucket, 110 จุดวาป & Hover-Freeze",
      description:
        "ศูนย์กลางจัดการ Routing Bucket และจุดวาปทั้งหมดของเซิร์ฟเวอร์ (110 พิกัดฝั่ง Server)\n• โลกหลัก (ปิด NPC/รถทุก Bucket): main(0), farm(10), wz(20), afk(30), shop(40), story(50), skinzone(60) + Warzone Arena 100–108\n• จุดวาป 110 จุด: Custom Map 10 จุด, Land 4 จุด, Loop Zone 7 จุด และ AFK01–AFK89 (ครอบคลุมอินทีเรีย GTA Online ตั้งแต่ Casino ยัน Money Fronts)\n• Hover-Freeze กันตกแมพ: ลอยสูง 1.5m โปร่งแสงจนกว่าผู้เล่นกด [ENTER] (ทำงานอัตโนมัติตอนเข้าเซิร์ฟครั้งแรก) + หน้าจอโหลด PZ-RRC-Wall.jpg",
      porRole: "ออกแบบหน้าจอโหลด PZ-RRC-Wall.jpg, UI ปุ่มกด ENTER Hover-Freeze และรวบรวมพิกัด AFK01–AFK89",
      synRole: "Routing Bucket Manager, O(1) RAM Bucket Maps, ปิด NPC ทุก Bucket, AuthorizedWarp Window 15s และ syn_guard AllowTeleport",
      moominRole: "",
      commands: "/world [id], /setworld [playerId] [world] (ACE) | [ENTER] ปลดล็อก Hover-Freeze",
      database: "Server RAM Maps (PlayerWorlds, BucketCounts, BucketPlayers — O(1))",
      perfSecurity: "พิกัดเก็บ Server-only, Rate-limit 400ms/2000ms, ปิด Population ทุก Bucket ลดโหลด OneSync",
      exports: "Client: Warp, GetWorld, GetTarget, Freeze | Server: SetWorld, GetPlayerWorld, GetWorldPlayerCount, GetBucketCounts, GetAllPositions, GetWorlds",
      color: "mint",
      category: "PZ_System",
      resource: "[PZ_System] / PZ_Teleport_Core",
      priority: "normal",
      pinned: false,
      rotation: -0.8,
      checklist: [
        { id: "ck-tp-1", text: "Routing Bucket Manager (0/10/20/30/40/50/60/100–108)", done: true },
        { id: "ck-tp-2", text: "พิกัด 110 จุด รวม AFK01–AFK89 ครบทุก DLC", done: true },
        { id: "ck-tp-3", text: "Hover-Freeze กันตกแมพ + หน้าจอโหลด + syn_guard bridge", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-item-core",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_Item_Core — คลังข้อมูลไอเทมกลาง & 103 ไอคอน PNG",
      description:
        "ศูนย์รวมคอนฟิกไอเทม/อาวุธ/บัญชีกลาง (63 รายการ + 103 รูปภาพ .png ใน Img/) ที่ PZ_Inventory_Core, PZ_Menu_Admin และ PZ_Noti_Progress ใช้ร่วมกัน\n• แคตตาล็อก 63 ชิ้น: อาวุธ 14 ชิ้น (Poolcue/Bottle LV0–3 & WZ, Knife, RPG), ยา/เกราะ/AED 3 เกรด (ปกติ / Agency / Warzone), เงิน/เงินแดง/บัตร/ปูน/สายไฟ, เหรียญ AFK SS01–SS10 (10), เหรียญ Online SS01–SS10 (10), แฟชั่น 5 ชิ้น (หมู/ปลา/ดาว/แมว/หมา)\n• รักษาลำดับไอเทมตามบรรทัดไฟล์ config จริง (configOrderMap)",
      porRole: "จัดทำ/วาดไอคอน PNG 103 ไฟล์, จัดหมวดหมู่ไอเทม 63 รายการ และลำดับแสดงผลในกระเป๋า",
      synRole: "Shared Registry ให้ฝั่ง Server/Client อ่านตรงไม่เปลือง Bandwidth ส่งรายการไอเทมซ้ำ",
      moominRole: "",
      commands: "ไม่มี (Shared Registry & Image Assets)",
      database: "Shared Lua Config (PZ-All-Item-Config.lua)",
      perfSecurity: "0 Network Sync Overhead — โหลดเป็น shared_script ทั้ง Client & Server",
      exports: "Shared: GetItem, GetAllItems, GetItemImage, GetMetaConfigs",
      color: "yellow",
      category: "PZ_System",
      resource: "[PZ_System] / PZ_Item_Core",
      priority: "normal",
      pinned: false,
      rotation: 0.5,
      checklist: [
        { id: "ck-it-1", text: "นิยามไอเทม/อาวุธครบ 63 ชิ้น + ไอคอน 103 ไฟล์", done: true },
        { id: "ck-it-2", text: "ระบบคงลำดับเรียงตามบรรทัดไฟล์ (configOrderMap)", done: true },
        { id: "ck-it-3", text: "Shared Exports พร้อมใช้งานทั้งฝั่ง Client & Server", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-userprofiles",
      columnId: "col-done",
      owners: ["por", "syn"],
      title: "PZ_UserProfiles — ดึงโปรไฟล์ Steam/Discord พร้อม LRU Cache",
      description:
        "ไลบรารี Node.js ฝั่ง Server-only (axios + steamhex) ดึงรูปโปรไฟล์และข้อมูลจาก Steam & Discord API v10 อย่างปลอดภัยต่อ Rate Limit\n• LRU Cache สูงสุด 5,000 รายการ (TTL 24 ชม., Miss 60 วิ, คืนค่าเก่าเมื่อติด 429)\n• Steam Batch Coalescing: รวมคำขอพร้อมกันได้สูงสุด 100 SteamID ใน 1 HTTP Request (หน้าต่าง 150ms)\n• Discord In-Flight Dedup + HTTP 429 Exponential Backoff (สูงสุด 60 วิ) + รองรับแปลง Base64",
      porRole: "นำ URL รูปโปรไฟล์ไปแสดงใน PZ_ScoreBoard และ UI โปรไฟล์ผู้เล่น",
      synRole: "Backend Node.js LRU Cache 5,000, Steam 100-ID Coalescing, HTTP 429 Backoff และ Convar Token Security",
      moominRole: "",
      commands: "ไม่มี (Server-only Node.js Library)",
      database: "In-Memory Bounded LRU Cache (5,000 Steam + 5,000 Discord, TTL 24h)",
      perfSecurity: "Batch 100 SteamIDs/Request, Timeout 5s, เก็บ Key ใน Convar (discord_botToken / steam_webApiKey)",
      exports: "Server: Discord(identifier, options), Steam(identifier, options)",
      color: "lavender",
      category: "PZ_System",
      resource: "[PZ_System] / PZ_UserProfiles",
      priority: "normal",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-up-1", text: "LRU Cache 5,000 entries + Steam 100-ID Batching", done: true },
        { id: "ck-up-2", text: "Discord API v10 + 429 Backoff + Convar Credentials", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-discordrpc-restart",
      columnId: "col-done",
      owners: ["por"],
      title: "PZ_DiscordRPC & PZ_Restart_Noti — สถานะ Discord & แจ้งเปิดเซิร์ฟ",
      description:
        "2 ระบบเชื่อมต่อ Discord น้ำหนักเบา:\n• PZ_DiscordRPC (v0.0.4): โชว์ [ID] ชื่อ-นามสกุลตัวละคร + จำนวนคนออนไลน์ (X/1024 Players) จาก GlobalState.playerCount (0 ลูปฝั่ง Server) พร้อม 2 ปุ่มกดเข้า Discord & Facebook (อัปเดตทุก 15 วิ)\n• PZ_Restart_Noti (v1.0.0): สคริปต์ Server-only ยิง Discord Webhook สีเขียว 'RERUN COMMU ONLINE' หลังเปิดเซิร์ฟ 4 วิ",
      porRole: "จัดการอาร์ตเวิร์กโลโก้ Discord RPC, ข้อความสถานะ, ปุ่มลิงก์ และรูปแบบ Embed แจ้งเปิดเซิร์ฟ",
      synRole: "ย้ายการนับคนออนไลน์ไปใช้ GlobalState.playerCount (0 ลูปฝั่ง Server) และย้าย Webhook เข้า Convar",
      moominRole: "",
      commands: "ไม่มี (ทำงานอัตโนมัติ)",
      database: "ไม่มี (GlobalState.playerCount + Convar pz_restart_noti_webhook)",
      perfSecurity: "Zero server loop ใน DiscordRPC + ซ่อน Webhook URL ใน Convar",
      exports: "ไม่มี (Standalone)",
      color: "sky",
      category: "PZ_System",
      resource: "PZ_DiscordRPC / PZ_Restart_Noti",
      priority: "normal",
      pinned: false,
      rotation: 0.9,
      checklist: [
        { id: "ck-dr-1", text: "PZ_DiscordRPC ใช้ GlobalState.playerCount (Zero Server Loop)", done: true },
        { id: "ck-dr-2", text: "PZ_Restart_Noti ส่ง Embed อัตโนมัติผ่าน Convar Webhook", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [RRC_Zone] ---
    {
      id: "card-done-warzone",
      columnId: "col-done",
      owners: ["por", "syn", "moomin"],
      title: "RRC_Warzone v2.0 — โซนซ้อมไฟต์ 24 แมพ, บอท 20 ตัว & ชุดทีม",
      description:
        "ระบบ Warzone PvP & ฝึกซ้อมฉบับรวม PZ SVG UI + Syn Server Authority + Moomin 3D Arena\n• Worlds/Buckets: Lobby (100), Warzone 1–5 (101–105), Random Kill 1–3 (106–108) แยกขาดจาก Skinzone (60)\n• แผนที่ 24 โซน (มีภาพ WzMap01–24.png): Lobby, Random Kill 1–3, ซ้อมบอท 4 แบบ และ 16 แมพสนามจริง\n• Starter Kit อัตโนมัติ + ร้านไอเทม/อาวุธ $1 (ลบของ Warzone ทิ้งทั้งหมดเมื่อกลับเมืองหรือหลุดเกม)\n• ชุดฮู้ดแบ่งทีม 12 สี (คืนชุดเดิมอัตโนมัติตอนออก) + บอทซ้อม 20 ตัวใน Warzone 5 (Headshot Only 500 HP, เกิดใหม่ 3 วิ, 0 CPU เมื่อห้องว่าง)\n• กัน Stealth Kill อาวุธทื่อ 17 ชนิด + ระบบกู้คืนกลับเมืองเมื่อหลุด/เข้าใหม่",
      porRole: "ออกแบบ PZ-Warzone-UI (SVG + 6 เสียง Sci-Fi), ภาพแผนที่ 24 แมพ (WzMap01–24.png) และ UI เลือกชุดทีม",
      synRole: "Server-Authoritative Buckets 100–108, บอท Headshot Only 20 ตัว, Recovery SQL ตอนหลุดเกม, ลบของ Warzone & Anti-Stealth Kill",
      moominRole: "โมเดล 3D สนามลอยฟ้า (PZ_Map_SciFi), โมเดลอาวุธ WZ และชุดฮู้ดแบ่งทีม 12 สี (torso 525)",
      commands: "[K] (/warzone_menu), /warzone | NPC ทางเข้า (-326.15, -981.14) & ด้านใน",
      database: "อัปเดต users.position กลับเมืองใน MySQL เมื่อผู้เล่นหลุดใน Warzone",
      perfSecurity: "บอทซ้อมเริ่ม/หยุดตาม pz_teleport:worldChanged (0 CPU เมื่อห้องว่าง), Live Count 2s debounced ส่งเฉพาะคนเปิดเมนู",
      exports: "Client: OpenWarzoneMenu, TeleportToWarzone, TeleportToCity | Server: IsPlayerInWarzone, GetPlayerWarzone, SendPlayerToWarzone, ReturnPlayerToCity",
      color: "pink",
      category: "RRC_Zone",
      resource: "[RRC_Zone] / RRC_Warzone",
      priority: "normal",
      pinned: false,
      rotation: -0.7,
      checklist: [
        { id: "ck-wz-1", text: "9 Buckets (100–108) + 24 แมพ + นับจำนวนคนสดทุก 2 วิ", done: true },
        { id: "ck-wz-2", text: "Starter Kit + ร้าน $1 + ลบของ Warzone อัตโนมัติ + Recovery", done: true },
        { id: "ck-wz-3", text: "ฮู้ด 12 สี + บอท Headshot Only 20 ตัว + Anti-Stealth Kill", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [RRC_Model] ---
    {
      id: "card-done-skin-core",
      columnId: "col-done",
      owners: ["por", "syn", "moomin"],
      title: "RRC_Skin_Core v2.0 — ระบบสกินอาวุธ 3D Preview & Kill FX",
      description:
        "ตัวจัดการสกินอาวุธ VARMOD ครบวงจร รองรับอาวุธ 16 ชนิด และ 4 แพ็กสกิน (DCD, KBT, Royal Chrome, Skeleton)\n• ฐานข้อมูล MySQL: ตาราง syn_weapon_skins (โหลดแบบ Batch 200 คนตอนเปิดเซิร์ฟ)\n• หน้าต่างพรีวิว 3D: เสกโมเดลอาวุธจริงหน้ากล้อง หมุนอัตโนมัติ/ลากเมาส์หมุนได้ เชื่อมจากปุ่ม SKIN ใน PZ_Inventory_Core\n• Trial Skin API (ApplyTrialSkin / ClearTrialSkins) สำหรับ PZ_Skinzone ไม่กระทบ SQL\n• Kill FX Sync: ตรวจระยะ/เจ้าของ/คูลดาวน์ 1.5 วิ ฝั่ง Server แล้วส่งเอฟเฟกต์ในรัศมี 80m ผ่าน rrc_spatial",
      porRole: "ออกแบบหน้าต่าง PZ-Skin-Core-UI, ระบบพรีวิวอาวุธ 3D ลากหมุนได้ และเชื่อมปุ่ม SKIN ในกระเป๋า",
      synRole: "ตาราง SQL syn_weapon_skins, Batch Load 200 คน, ตรวจสิทธิ์เจ้าของ, Kill FX Validation & Sync ผ่าน rrc_spatial",
      moominRole: "ปั้นและตั้งค่าโมเดล 3D VARMOD ทั้ง 4 แพ็กสกิน (DCD, KBT, Royal Chrome, Skeleton) และจุดยึด Component อาวุธ 16 ชนิด",
      commands: "/weaponskin [weapon] | Admin: /giveskin [id] [weapon] [skin], /removeskin",
      database: "MariaDB: syn_weapon_skins (PK: identifier, weapon)",
      perfSecurity: "Batch load 200 คน/ครั้ง, RequireOwnership=true, Kill FX cooldown 1.5s & distance check (12m/350m)",
      exports: "Client: OpenSkinMenu, ApplyWeaponSkin, ApplySavedSkin, ApplyTrialSkin, ClearTrialSkins, GetSkinPacks | Server: GiveSkin, RemoveSkin, HasSkin, TriggerKillEffect",
      color: "lavender",
      category: "RRC_Model",
      resource: "[RRC_Model] / RRC_Skin_Core",
      priority: "normal",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-sc-1", text: "SQL syn_weapon_skins + รองรับ 16 อาวุธ / 4 แพ็กสกิน", done: true },
        { id: "ck-sc-2", text: "3D Weapon Preview ลากหมุนได้ + Trial Skin API", done: true },
        { id: "ck-sc-3", text: "Server-Validated Kill FX (80m via rrc_spatial) + คำสั่งแอดมิน", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-weapon-classic",
      columnId: "col-done",
      owners: ["moomin", "por"],
      title: "PZ_Weapon_Classic — โมเดล 3D อาวุธไม้พูล & ขวด 10 ระดับ",
      description:
        "แพ็กอาวุธ Add-on ประจำเซิร์ฟเวอร์ (42 ไฟล์ .meta + 42 ไฟล์สตรีม .ydr/.ytd)\n• 10 อาวุธหลัก: WEAPON_POOLCUE_LV0–LV3, WEAPON_POOLCUE_WZ, WEAPON_BOTTLE_LV0–LV3, WEAPON_BOTTLE_WZ\n• สตรีมโมเดล Classic + Mod 01–03 + Mod DCD พร้อมสคริปต์สลับ Component สกินไม่ชนกัน",
      porRole: "ตั้งค่าคอนฟิก Meta 10 อาวุธ, สคริปต์สลับสกิน Component Exports และเชื่อมเข้า PZ_Item_Core",
      synRole: "ปรับสมดุลดาเมจและคริติคอลของอาวุธทั้ง 10 ระดับใน syn_damage",
      moominRole: "ปั้นโมเดล 3D & ทำเท็กซ์เจอร์อาวุธไม้พูล/ขวดครบ 42 ไฟล์ (24 .ydr + 18 .ytd: Classic, LV0–LV3, WZ, Mod 01–03, DCD)",
      commands: "ไม่มี (Weapon 3D Add-on Pack + Client Exports)",
      database: "ไม่มี (42 .meta + 42 stream files)",
      perfSecurity: "พรีโหลดโมเดล Component ก่อนสวมและล้าง Component ที่ชนกันอัตโนมัติ",
      exports: "Client: ApplyWeaponSkin, ClearWeaponSkin, GetWeaponSkins",
      color: "yellow",
      category: "RRC_Model",
      resource: "[RRC_Model] / PZ_Weapon_Classic",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-wc-1", text: "โมเดล 3D & Texture 42 ไฟล์ (24 .ydr + 18 .ytd)", done: true },
        { id: "ck-wc-2", text: "Meta ครบ 10 อาวุธ (LV0–LV3 + WZ) + Client Exports", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-skin-skeleton",
      columnId: "col-done",
      owners: ["moomin", "syn"],
      title: "MM_Skin_Skeleton v2.6 — โมเดล 3D โครงกระดูก, VFX & ปืนสตั้น",
      description:
        "แพ็กสกิน 6 อาวุธ (Bottle, Knife, Knuckle, Machete, Poolcue, Revolver MK2) พร้อมระบบ VFX และปืนสตั้นครบชุด:\n• Grip & Trail VFX: หมอกดำ+ถ่านไฟบนอาวุธ (ซิงค์ 65m) + ไอควันตามรอยเดิน (45m)\n• 3D Kill Burst (3 วิ): ระเบิดช็อกเวฟ + พร็อพหัวกะโหลกและกระดูก 3 มิติหมุนกระจาย\n• Zero-Damage Stun Revolver (WEAPON_REVOLVER_MK2): ปรับดาเมจเป็น 0, ปิดล็อกเป้า, Server ตรวจยิงโดน 1 เป้า/นัด (125m) → ล้มสตั้น 4.5 วิ + กล้องสั่น + กันสตั้นซ้ำ 3 วิ (ใช้ได้กับบอทซ้อมด้วย)",
      porRole: "เชื่อมรายการไอคอน 6 อาวุธเข้าเมนูสกิน",
      synRole: "Backend Server-Authoritative Stun Revolver (1 เป้า/นัด, Anti-Stunlock 3s, 125m) และซิงค์ Impact FX ผ่าน rrc_spatial",
      moominRole: "ปั้นโมเดล 3D ครบ 6 อาวุธโครงกระดูก (.ydr), พร็อพหัวกะโหลก/กระดูก 3D สำหรับ Kill Burst (.ydr/.ytyp), ไอคอน 6 ไฟล์ และออกแบบ VFX",
      commands: "ถือ WEAPON_REVOLVER_MK2 ยิงสตั้นอัตโนมัติ (0 Damage)",
      database: "สิทธิ์สกินเก็บใน RRC_Skin_Core (syn_weapon_skins)",
      perfSecurity: "จำกัด wisps สูงสุด 28 ชิ้น, พร็อพ 3D ไร้คอลลิชัน, Server ตรวจระยะ 125m & Bucket เดียวกัน",
      exports: "Client: PlayKillBurst | Events: mm_skin_skeltone:client:playKillBurst, applyRevolverStun",
      color: "peach",
      category: "RRC_Model",
      resource: "[RRC_Model] / [RRC_Weapon_Mod] / MM_Skin_Skeleton",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-sk-1", text: "โมเดล 3D 6 อาวุธ + พร็อพกะโหลก/กระดูก 3D + ไอคอน (Moomin)", done: true },
        { id: "ck-sk-2", text: "Grip/Trail VFX + 3D Explosive Kill Burst", done: true },
        { id: "ck-sk-3", text: "Server-Authoritative Stun Revolver (4.5s knockdown + anti-stunlock)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-skin-dcd-kbt",
      columnId: "col-done",
      owners: ["moomin", "por"],
      title: "PZ_Skin_DCD & PZ_Skin_KBT — โมเดล 3D สกิน DCD & Kabuto",
      description:
        "2 แพ็กสกินใน [RRC_Weapon_Mod]:\n• PZ_Skin_DCD: โมเดล 3D Poolcue/Bottle DCD + เอฟเฟกต์ภาพติดตาสีชมพูมาเจนตา + เส้นแสง DrawPoly 4 เฟรมตอนเหวี่ยง (คูลดาวน์ 250ms, สูงสุด 24 ghost, ซิงค์ Server 35m ผ่าน rrc_spatial)\n• PZ_Skin_KBT (v1.0): โมเดล 3D Kabuto Kunaigun สำหรับ Bottle (w_me_bottle_kbt.ydr / COMPONENT_BOTTLE_MOD_KBT) + 5 ไอคอน PNG",
      porRole: "ไอคอน 10 ไฟล์ และสคริปต์เอฟเฟกต์ภาพติดตา/ริบบิ้นแสง DrawPoly",
      synRole: "ตรวจสอบ Server validation (คูลดาวน์ 250ms, max 4 frames) และส่งต่อผ่าน rrc_spatial (35m)",
      moominRole: "ปั้น/แปลงโมเดล 3D อาวุธ DCD (Poolcue/Bottle) และ Kabuto Kunaigun (w_me_bottle_kbt.ydr) พร้อมไฟล์ Meta/Archetypes",
      commands: "ทำงานอัตโนมัติเมื่อเหวี่ยงอาวุธที่ใส่สกิน DCD",
      database: "สิทธิ์สกินเก็บใน syn_weapon_skins",
      perfSecurity: "Server validate hash/frame cap + broadcast เฉพาะระยะ 35m ใน Bucket เดียวกัน",
      exports: "Events: pz_skin_dcd:syncGhost → pz_skin_dcd:playGhost",
      color: "mint",
      category: "RRC_Model",
      resource: "[RRC_Model] / PZ_Skin_DCD & PZ_Skin_KBT",
      priority: "normal",
      pinned: false,
      rotation: -0.9,
      checklist: [
        { id: "ck-dk-1", text: "PZ_Skin_DCD (โมเดล 3D + Ghost Afterimage + DrawPoly Ribbon)", done: true },
        { id: "ck-dk-2", text: "PZ_Skin_KBT (โมเดล 3D Kabuto Kunaigun + Meta + 5 Icons)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-royalchrome-garageprop",
      columnId: "col-done",
      owners: ["moomin", "syn"],
      title: "syn_skin_royalchrome & RR_garageprop — โมเดล 3D สกินหรู & แท่นการาจ",
      description:
        "2 แพ็กโมเดล 3D ใน [RRC_Model]:\n• syn_skin_royalchrome (v1.1, 22 ไฟล์): โมเดล 3D สกินหรู Luxury Gothic สำหรับ Poolcue, Combat Knife และ Broken Bottle (.ydr/_hi.ydr/.ytd) + ไอคอน 5 ไฟล์ + อนุภาค Kill FX (lux_pool_fx.ypt)\n• RR_garageprop (v1.0): โมเดลพร็อพ 3D แท่นโฮโลแกรมจุดเบิกรถ rr_garage_pad (1.61 MB .ydr + .ytyp) ใช้แสดงจุดเบิกใน RR_garage",
      porRole: "ตรวจสอบการวางแท่นโฮโลแกรมและไอคอนสกินในหน้าเมนู",
      synRole: "แพ็ก Manifest, Meta Patch (WEAPONINFO_FILE_PATCH) และเชื่อม lux_pool_fx เข้า RRC_Skin_Core",
      moominRole: "ปั้นโมเดล 3D + Hi-LOD + Texture สกิน Royal Chrome 3 อาวุธ, เอฟเฟกต์ lux_pool_fx.ypt และพร็อพ 3D แท่นการาจ rr_garage_pad.ydr",
      commands: "ไม่มี (3D Asset Stream Packs)",
      database: "ไม่มี (Zero-script stream packs)",
      perfSecurity: "0.00ms resmon — สตรีมเฉพาะตอนผู้เล่นเข้าใกล้หรือถืออาวุธ",
      exports: "เชื่อม RRC_Skin_Core (lux_pool_fx) และ RR_garage (rr_garage_pad)",
      color: "lavender",
      category: "RRC_Model",
      resource: "syn_skin_royalchrome / RR_garageprop",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-rgp-1", text: "syn_skin_royalchrome (โมเดล 3D 3 อาวุธ + lux_pool_fx.ypt)", done: true },
        { id: "ck-rgp-2", text: "RR_garageprop (พร็อพ 3D แท่น rr_garage_pad ใช้ใน RR_garage)", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [RRC_Map] ---
    {
      id: "card-done-map-scifi-aurora",
      columnId: "col-done",
      owners: ["moomin", "por"],
      title: "PZ_Map_SciFi & RR_aurora — แมพ 3D สนามลอยฟ้า & โมเดลแสงเหนือ",
      description:
        "แมพ 3D และบรรยากาศหลักของเซิร์ฟเวอร์:\n• PZ_Map_SciFi: โมเดล 3D สนาม Warzone/Skinzone ลอยฟ้า (warzone.ydr 2.43 MB + ytyp/ymap/_manifest) พร้อมสคริปต์ไฟโดม 10 ดวง ปรับความสว่างกลางวัน-กลางคืนอัตโนมัติในระยะ 185m\n• RR_aurora (v1.0): โมเดล 3D ม่านแสงเหนือออโรร่า (xdoy_aurora_curtain.ydr + .ytd + .ycd) 2 ริบบิ้น ปรับความโปร่งแสงตามเวลา ซ่อนในอาคาร",
      porRole: "ปรับแสงไฟโดม 10 ดวง (กลางวัน/กลางคืน) และตั้งค่าบรรยากาศแสงเหนือ",
      synRole: "ตรวจสอบระยะ render/despawn (185m / 16000m) ไม่ให้กิน FPS ผู้เล่น",
      moominRole: "จัดการโมเดล 3D สนามลอยฟ้า (warzone.ydr 2.43MB, ytyp/ymap/collision) และโมเดลม่านแสงเหนือ/แอนิเมชัน (.ydr/.ytd/.ycd)",
      commands: "/aurora [auto|on|off] (เปิด/ปิดแสงเหนือ)",
      database: "ไม่มี (3D Map Assets + GlobalState NetTime)",
      perfSecurity: "ไฟโดมทำงานเฉพาะเมื่ออยู่ในระยะ 185m ของสนาม, แสงเหนือซ่อนอัตโนมัติในอาคาร",
      exports: "ใช้เป็นสนามหลักของ RRC_Warzone และ PZ_Skinzone",
      color: "sky",
      category: "RRC_Map",
      resource: "[RRC_Map] / PZ_Map_SciFi & RR_aurora",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-ms-1", text: "PZ_Map_SciFi (โมเดล 3D สนาม 2.43MB + ไฟโดม 10 ดวง)", done: true },
        { id: "ck-ms-2", text: "RR_aurora (โมเดลแสงเหนือ + แอนิเมชัน + /aurora)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-map-ipl-tiles",
      columnId: "col-done",
      owners: ["syn", "moomin"],
      title: "bob74_ipl v2.5 & map — อินทีเรียถึง DLC 3570 & แผนที่มินิแมพ",
      description:
        "• bob74_ipl (v2.5.0, 116 สคริปต์ + 19 ไฟล์สตรีม .ybn/.ymap/.ytyp/.ydr): โหลด IPL/อินทีเรีย GTA Online ครบทุก DLC จนถึง Build 3570 (Money Fronts) รองรับจุดวาป AFK01–AFK89 ครบทุกห้อง (ปิด UFO/North Yankton)\n• map: แพ็กแผนที่มินิแมพ/Pause Map 78 ไฟล์ (65 .ydd + 13 .ytd) พร้อมตั้งค่าระดับซูม 0–4 และ SetRadarZoom(1100)",
      porRole: "ปรับแต่งสี/สไตล์ภาพมินิแมพหากต้องการรีแบรนด์",
      synRole: "จัดการ IPL Loaders ให้เข้ากับ Game Build 3570 และจุดวาป AFK01–AFK89",
      moominRole: "ตรวจสอบไฟล์คอลลิชัน .ybn (13 ไฟล์), .ymap/.ydr ใน bob74_ipl และเท็กซ์เจอร์แผนที่ 78 ไฟล์ไม่ให้ทับซ้อนกับแมพเสริม",
      commands: "ไม่มี (ทำงานอัตโนมัติตอนบูต)",
      database: "ไม่มี (IPL Loader + 19 Collision/Prop + 78 Radar Tiles)",
      perfSecurity: "ตั้งค่าซูมครั้งเดียวตอนเริ่ม (0.00ms loop), ปิด IPL ที่ไม่จำเป็น (UFO/Red Carpet/North Yankton)",
      exports: "Client (bob74_ipl): GVariables, EnableIpl, GetPedheadshotTexture",
      color: "yellow",
      category: "RRC_Map",
      resource: "[RRC_Map] / bob74_ipl & map",
      priority: "normal",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-mi-1", text: "bob74_ipl รองรับถึง DLC 3570 (Money Fronts) + 19 ไฟล์แก้คอลลิชัน", done: true },
        { id: "ck-mi-2", text: "map 78 ไฟล์สตรีม + ปรับซูมเรดาร์ 0–4", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [PZ_Cloth] ---
    {
      id: "card-done-rr-skin",
      columnId: "col-done",
      owners: ["por", "moomin"],
      title: "RR_skin — ระบบแต่งตัวละคร NUI & Session Token ความปลอดภัย",
      description:
        "ตัวแทน esx_skin พร้อมหน้า UI แต่งตัวแบบ Vite (ปุ่มมุมกล้องหัว/ตัว/เท้า, หมุนกล้อง, ซูม, ท่าโพส)\n• ความปลอดภัยฝั่ง Server: บังคับใช้ Save Session Token แบบใช้ครั้งเดียว (TTL 15 นาที), คูลดาวน์ 1.5 วิ, เช็คขนาด JSON ≤8KB, Whitelist 80+ คีย์ และรองรับทั้งตาราง user_skins และ users.skin\n• ไอเทมกดใช้: RESKIN (หัก 1 ชิ้นแล้วเปิดหน้าแต่งตัวบันทึกได้)",
      porRole: "ออกแบบและดูแลหน้า Vite Skin UI, มุมกล้อง 4 ปุ่ม, ท่าลองชุด และ Blacklist ชุด",
      synRole: "Backend Save Session Token (TTL 15m), SQL Dual-Table (user_skins / users.skin), Sanitize 80+ Keys",
      moominRole: "ทดสอบการสวมใส่โมเดล 3D เสื้อผ้า, โครงหน้า, ผม, พร็อพ และเช็คปัญหาทะลุ/Clipping บนตัวละคร Freemode",
      commands: "Admin: /skin, /skinid [id], /skinsave | Item: RESKIN",
      database: "MariaDB: user_skins (auto-detect) หรือ users.skin + xPlayer._cachedSkin",
      perfSecurity: "Single-use Session Token, Cooldown 1.5s, Max 8KB JSON, Component range [-20, 1000]",
      exports: "Server: AuthorizeSave(src, ttlSec) | Callback: RR_skin:getPlayerSkin",
      color: "pink",
      category: "PZ_Cloth",
      resource: "[PZ_Cloth] / RR_skin",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-rs-1", text: "Vite Skin UI + กล้อง 4 มุม + ท่าลองชุด", done: true },
        { id: "ck-rs-2", text: "Save Session Token + Sanitize 80+ Keys + Dual SQL Table", done: true },
        { id: "ck-rs-3", text: "ไอเทม RESKIN + คำสั่ง /skin /skinid /skinsave", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-cloth-packs",
      columnId: "col-done",
      owners: ["moomin"],
      title: "แพ็กโมเดลชุด Citizen ชาย (3 แพ็ก) & รองเท้า Lowrider",
      description:
        "แพ็กโมเดลเสื้อผ้า 3D ที่ลงไฟล์สตรีมพร้อมใช้งานแล้วใน [PZ_Cloth]:\n• Citizen_hood (30 ไฟล์): โมเดล 3D เสื้อฮู้ดชาย (jbib_000_u) + 26 ลาย\n• Citizen_suit (61 ไฟล์): โมเดล 3D ชุดสูทชาย 3 โมเดล + 54 ลาย\n• Citizen_m_shoes (7 ไฟล์) & FiveM (12 ไฟล์): โมเดล 3D รองเท้า Lowrider ชาย/หญิง 5 ลาย (หมายเหตุ: รองเท้าชายใน Citizen_m_shoes ซ้ำกับไฟล์ชายใน FiveM)",
      porRole: "ตรวจสอบลำดับและเลข Drawable ในหน้าแต่งตัว RR_skin",
      synRole: "ตรวจสอบความสะอาดของ Manifest และขนาดสตรีมรวม",
      moominRole: "ปั้น/จัดทำแพ็กโมเดล 3D เสื้อผ้า Citizen_hood (26 ลาย), Citizen_suit (54 ลาย), รองเท้า Lowrider ชาย/หญิง ด้วย grzyClothTool และเช็คลบไฟล์ซ้ำ",
      commands: "ไม่มี (3D Clothing Stream Packs)",
      database: "ไม่มี (grzyClothTool .meta / .ymt / .ydd / .ytd)",
      perfSecurity: "ควรลบไฟล์รองเท้าชายที่ซ้ำกันระหว่าง Citizen_m_shoes กับ FiveM เพื่อประหยัดแบนด์วิดท์",
      exports: "ใช้งานผ่าน RR_skin & skinchanger",
      color: "lavender",
      category: "PZ_Cloth",
      resource: "[PZ_Cloth] / [Citizen_m_clothes] & FiveM",
      priority: "normal",
      pinned: false,
      rotation: -0.8,
      checklist: [
        { id: "ck-cp-1", text: "Citizen_hood (26 ลาย) & Citizen_suit (54 ลาย)", done: true },
        { id: "ck-cp-2", text: "Citizen_m_shoes & FiveM Lowrider shoes (ชาย/หญิง)", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [Syntax_Combat] ---
    {
      id: "card-done-syn-damage",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_damage v3.2 — ดาเมจฝั่ง Server, คริติคอล, Anti-Cheat & Web UI",
      description:
        "หัวใจระบบไฟต์แบบ Server-Authoritative คุมดาเมจ คริติคอล และตรวจจับโปรสายยิง/ตี:\n• ดาเมจคงที่ (Flat Damage) แยกอาวุธ 14 ระดับ + ซับเกราะก่อนเลือด + ปิด Native Crit (GlobalState.syn_damage_modifiers: Weapon 0.25 / Melee 0.20)\n• Headshot Critical: Poolcue/Bottle LV1 & HeavySniper 100%, Sniper 50%, Carbine 25%, Assault 20%, SMG/Bat 15%, Revolver MK2 0% (คูลดาวน์ 1.5 วิ)\n• Stealth Kill Allowlist 11 มีด/ขวด (กันไม้พูล/มาเชเต้) + ตรวจระยะ/มุม/Bucket/กล้อง Silent-Aim + เครื่องยนต์สถิติ SPRT & Triggerbot\n• ส่งผลตรวจเข้า syn_guard + เก็บ Forensic JSONL Log + มีเว็บ Dashboard ดู Log ที่ /syn_damage/",
      porRole: "",
      synRole: "ดูแลสมดุลดาเมจ 14 อาวุธ, Anti-Cheat สถิติ SPRT, เชื่อม syn_guard & RRC_Skin_Core และเว็บดู Log",
      moominRole: "",
      commands: "Admin: /testcrit, /testmelee, /testdamage, /serverdebug, /damageprofile | Debug: /damagedebug, /xlhitdebug",
      database: "Forensic JSONL Logs (logs/*.jsonl — 20+ ไฟล์) + GlobalState.syn_damage_modifiers",
      perfSecurity: "Web UI ปิดเป็นค่าเริ่มต้น, บังคับ Header X-Auth-Token ≥12 ตัว, IP Lockout 5 ครั้ง/10 นาที",
      exports: "Server: GetExpectedModifiers, AllowHeal, SetPlayerWorldContext, RegisterWorldBucket | Client: SyncBaseline",
      color: "peach",
      category: "Syntax_Combat",
      resource: "[Syntax_Combat] / syn_damage",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-sd-1", text: "Flat Damage 14 อาวุธ + Armor First + Headshot Crit + Stealth Kill", done: true },
        { id: "ck-sd-2", text: "Hard/Statistical/Behavioral Anti-Cheat ส่งเข้า syn_guard", done: true },
        { id: "ck-sd-3", text: "JSONL Forensic Logs + Read-only Web Dashboard (/syn_damage/)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-syn-hole",
      columnId: "col-done",
      owners: ["syn", "moomin"],
      title: "syn_hole — ระบบอุ้ม 33 ท่า (ขี่หลัง/อุ้มศพ/แย่งอุ้ม)",
      description:
        "ระบบอุ้มผู้เล่นและอุ้มศพ กด [F9] (บล็อกตอนติดคุก/ใส่กุญแจมือ)\n• 33 ท่าอุ้ม (อุ้มศพ 1 ท่า + ท่าอุ้มปกติ 15 ท่า + ท่า bbgcarry 15 ท่า + สตรีมแอนิเมชัน .ycd 20 ไฟล์)\n• ฝั่ง Server ตรวจสอบครบ: ระยะ ≤4m, Bucket เดียวกัน, คูลดาวน์ 1 วิ, ตรวจคนตายฝั่ง Server (ไม่เชื่อฝั่ง Client), ขอคำยินยอมคนเป็น (หมดเวลา 5–8 วิ) และระบบแย่งอุ้ม (steal)\n• แจ้ง syn_guard:SetCarried อัตโนมัติไม่ให้โดนแบนวาร์ป/บินตอนถูกอุ้ม",
      porRole: "ปรับปรุงเมนูเลือกท่าอุ้มเพิ่มเติมได้หากต้องการย้ายจาก ESX.UI.Menu",
      synRole: "Backend Server Validation, ตรวจคนตายฝั่ง Server, ระบบขอคำยินยอม/แย่งอุ้ม และ syn_guard:SetCarried Bridge",
      moominRole: "จัดการสตรีมไฟล์แอนิเมชัน 3D ท่าอุ้ม .ycd ครบ 20 คลิป (jinny@carry* / bbgcarry*) และปรับตำแหน่งกระดูก Attach",
      commands: "[F9] (syn_hold_action) เปิดเมนูเลือกท่าอุ้ม",
      database: "ไม่มี (RAM pending request TTL 8s + 20 .ycd clips)",
      perfSecurity: "Server check ระยะ ≤4m, Bucket เดียวกัน, คูลดาวน์ 1 วิ, ตรวจ death state จาก server เท่านั้น",
      exports: "Client: getHold, getHoldHost | Events: syn_hold:result, accept, cancel, steal, reattach",
      color: "mint",
      category: "Syntax_Combat",
      resource: "[Syntax_Combat] / syn_hole",
      priority: "normal",
      pinned: false,
      rotation: -0.7,
      checklist: [
        { id: "ck-sh-1", text: "33 ท่าอุ้ม + 20 ไฟล์แอนิเมชัน .ycd + เมนู [F9]", done: true },
        { id: "ck-sh-2", text: "Server Validation + Consent + แย่งอุ้ม + syn_guard bridge", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-item-combat",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_item_combat — ไอเทมสายไฟต์ AED, เกราะ, ยา (3 เกรด)",
      description:
        "ระบบไอเทมกู้ชีพและฟื้นฟู (provide 'formdev_itemcombat') เชื่อม PZ_Noti_Progress + แอนิเมชัน/พร็อพ + มาร์กเกอร์ 3D ชุบชีวิต\n• AED (ชุบ 140 HP ระยะ 3m): aed (9 วิ), aed_warzone (9 วิ ไม่หมด เฉพาะโซน Warzone), AED_agency (8 วิ เฉพาะตำรวจ/หมอ/สภา)\n• Armor (+100 เกราะ, 5 วิ): armor / armor_agency / armor_warzone\n• ยาเพิ่มเลือด: bandage (+30, 4 วิ), medikit (+100, 8 วิ), painkiller / agency / warzone (+40, 3 วิ)\n• Server ตรวจเวลาชุบจริง (≥duration-600ms), Bucket, สถานะตาย และขอ AllowHeal/AllowArmor/AllowRevive จาก syn_guard",
      porRole: "ไอคอนไอเทมใน PZ_Item_Core และแถบโหลดใน PZ_Noti_Progress",
      synRole: "Backend ActiveAed Session Validation, ตรวจโซน/Bucket/อาชีพ, หักของฝั่ง Server และ syn_guard Allowances",
      moominRole: "",
      commands: "กดใช้ผ่านกระเป๋า PZ_Inventory_Core หรือ Hotbar [1–9]",
      database: "ESX Inventory Items (12 รายการแยก 3 เกรด)",
      perfSecurity: "Global cooldown 1.5s, ตรวจเวลาชุบจริงฝั่ง Server กันสคริปต์ข้ามหลอด, ใช้ OAL (fxv2_oal)",
      exports: "provide 'formdev_itemcombat' | เรียก esx_ambulancejob:ReviveFromItem",
      color: "yellow",
      category: "Syntax_Combat",
      resource: "[Syntax_Combat] / syn_item_combat",
      priority: "normal",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-icb-1", text: "AED / Armor / Bandage / Medikit / Painkiller ครบ 3 เกรด", done: true },
        { id: "ck-icb-2", text: "Server Session Validation + syn_guard Allowances", done: true },
        { id: "ck-icb-3", text: "ปิดโค้ดเก่า client/syn_client.lua (ย้ายไป syn_damage แล้ว)", done: true }
      ],
      updatedAt: "2026-12-16"
    },

    // --- [Syntax_Phone] ---
    {
      id: "card-done-syn-phone",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_phone v1.2 — สมาร์ทโฟน iOS (Svelte 5, 10 แอป, กล้อง 13 ฟิลเตอร์)",
      description:
        "สมาร์ทโฟน Svelte 5 + Vite 6 + Tailwind v4 เปิดด้วย [F1] (ต้องมีไอเทม phone ในกระเป๋า)\n• 10 แอปที่เปิดใช้งาน: โทรศัพท์ (pma-voice, ลำโพง 6m, วิดีโอคอล WebRTC P2P), ข้อความ (แชทกลุ่ม/เสียง/GIF/รูป), กล้อง WebGL (หน้า-หลัง + 13 ฟิลเตอร์ timecycle), แกลเลอรี + ShareDrop (8m), ปฏิทิน, นาฬิกา/ปลุก (เสียง 3D 12m), กระเป๋าเงิน/จ่ายบิล, ตั้งค่า (TH/EN/TR, Walk Mode, โหมดเครื่องบิน), เครื่องคิดเลข, Indragrum (โพสต์/สตอรี่/เพลง YouTube)\n• อัปโหลดรูป/วิดีโอผ่าน Node.js multipart (Cloudflare R2 / FiveManage / Discord, สูงสุด 15MB)",
      porRole: "ช่วยปรับแต่งวอลเปเปอร์/ธีมเริ่มต้นหรือไอคอนให้เข้ากับแบรนด์ Reruncommu",
      synRole: "พัฒนาและดูแล Backend โทรศัพท์ทั้งหมด, MariaDB phone_devices, Node.js R2 Uploader, pma-voice Calls & WebRTC",
      moominRole: "",
      commands: "[F1] เปิด/ปิดโทรศัพท์ | /addphoto, /xverify",
      database: "MariaDB: phone_devices (oxmysql) + Hybrid JSON",
      perfSecurity: "AllowServerVideoRelay=false กันเน็ตเซิร์ฟเต็ม 900KB/s, แยก Secret ลง server_config.lua Convars",
      exports: "Client: RegisterApp, OpenApp, IsOpen, GetNumber, isCallActive | Server: GetPhoneNumber, PushNotification, SendMessage, PlaceCall, uploadMediaMultipart",
      color: "sky",
      category: "Syntax_Phone",
      resource: "[Syntax_Phone] / syn_phone",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-ph-1", text: "Svelte 5 UI + 10 แอปหลัก + Walk Mode + ShareDrop", done: true },
        { id: "ck-ph-2", text: "กล้อง WebGL 13 ฟิลเตอร์ + โทร/วิดีโอคอล pma-voice & WebRTC", done: true },
        { id: "ck-ph-3", text: "Node.js Media Uploader (R2/FiveManage) + DB phone_devices", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-screenshot-xsound",
      columnId: "col-done",
      owners: ["syn"],
      title: "screenshot-basic & xsound v1.5 — ระบบแคปภาพ & เสียง 3D",
      description:
        "2 ไลบรารีเสริมของระบบโทรศัพท์และเซิร์ฟเวอร์ (ปรับความปลอดภัยเพิ่มแล้วทั้งคู่):\n• screenshot-basic: แคปภาพหน้าจอ WebGL (Webpack prebuilt) — เสริม Koa pre-auth token gate ก่อนเขียนไฟล์, จำกัดขนาด 5MB, เช็ค Magic-Byte เฉพาะ JPEG/PNG/WEBP และกัน Path Traversal\n• xsound (v1.5.1): เล่นเสียง 3D รอบตัว/YouTube/Howler (ใช้ในเสียงเรียกเข้า, นาฬิกาปลุก, ลำโพงโทร) + /streamermode — ปิด event เก่าที่เสี่ยง และจำกัดระยะ ≤50m + เรทลิมิต 1.5 วิ",
      porRole: "",
      synRole: "Hardening ความปลอดภัย Koa Pre-Auth, MIME Magic-Byte, ปิด Event เก่าใน xsound และคุม Rate/Distance Limit",
      moominRole: "",
      commands: "/streamermode (ปิดเสียงเพลงทั้งหมดของ xsound)",
      database: "ไม่มี (Prebuilt Webpack + NUI Audio)",
      perfSecurity: "screenshot-basic จำกัด max 64 inflight & 5MB, xsound จำกัดระยะ 50m & cooldown 1.5s",
      exports: "screenshot-basic: requestScreenshot, requestScreenshotUpload, requestClientScreenshot | xsound: PlayUrl, PlayUrlPos, Destroy ฯลฯ",
      color: "lavender",
      category: "Syntax_Phone",
      resource: "[Syntax_Phone] / screenshot-basic & xsound",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-sx-1", text: "screenshot-basic เสริม Pre-Auth Gate + MIME Magic-Byte", done: true },
        { id: "ck-sx-2", text: "xsound v1.5.1 + /streamermode + Server Rate/Distance Limit", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [Syntex_System] ---
    {
      id: "card-done-carhud",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_carhud v2.0 — หน้าปัดไมล์เข็มอนาล็อก, บูสต์ & เรดาร์ยาง",
      description:
        "หน้าปัดรถยนต์ SVG/เข็มอนาล็อกสุดละเอียด (500ms นอกรถ / 50ms ในรถ พร้อม diff payload ลดการส่ง NUI)\n• เข็มวัดรอบ RPM + เข็ม Turbo Vacuum/Boost (BAR) + วงกลมน้ำมัน & สภาพเครื่อง\n• เรดาร์สภาพยาง (ปกติ/แตก/หลุด รองรับ 2 ล้อ, 4 ล้อ, 6+ ล้อ)\n• ไฟเตือนครบ: เครื่องยนต์, ไฟหน้า 3 ระดับ, เข็มขัด, ล็อกรถ, เบรกมือ, ไฟเลี้ยว/ฉุกเฉิน, ประตู 6 บาน\n• อ่านน้ำมันตรงจาก Entity StateBag (ent.state.fuel) ลดโหลด export",
      porRole: "ปรับตำแหน่ง/สีหน้าปัดร่วมกับชุด PZ HUD ได้ตามต้องการ",
      synRole: "พัฒนา Telemetry 20Hz แบบ Diffed Payload และอ่านค่าน้ำมันจาก StateBag (ent.state.fuel) ลดโหลด CPU",
      moominRole: "",
      commands: "แสดงผลอัตโนมัติเมื่อขึ้นยานพาหนะ",
      database: "ไม่มี (Entity StateBag fuel + LocalPlayer.state.seatbelt)",
      perfSecurity: "500ms นอกรถ / 50ms ในรถ + string-diff payload ส่ง NUI เฉพาะเมื่อค่าเปลี่ยน",
      exports: "Client: SetSeatbelt(state), SetHudVisible(visible)",
      color: "peach",
      category: "Syntex_System",
      resource: "[Syntex_System] / syn_carhud",
      priority: "normal",
      pinned: false,
      rotation: -0.7,
      checklist: [
        { id: "ck-ch-1", text: "เข็ม RPM & Turbo BAR + เกจน้ำมัน/เครื่อง + เรดาร์ยาง", done: true },
        { id: "ck-ch-2", text: "StateBag Fuel + Diffed NUI Payload 20Hz", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-wcc",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_wcc — ศูนย์ควบคุมสภาพอากาศ & เวลา (Zero-Broadcast)",
      description:
        "Weather Control Center ใช้ GlobalState.wcc ก้อนเดียว (0 network broadcast ตอนทำงานปกติ คำนวณเวลาฝั่ง Client 0.5 นาทีเกม/วินาทีจริง)\n• สภาพอากาศ 15 แบบ (EXTRASUNNY ถึง HALLOWEEN, XMAS เปิดรอยเท้า/ล้อบนหิมะ), เปลี่ยนแบบนุ่มนวล 15 วิ, โหมด Blackout และรองรับ Local Override เฉพาะบุคคล",
      porRole: "เชื่อม UI ปรับสภาพอากาศ/เวลาในแท็บ Weather ของ PZ_Menu_Admin",
      synRole: "สถาปัตยกรรม Zero-Broadcast GlobalState.wcc, Deterministic Client Clock และ 9 คำสั่งแอดมิน",
      moominRole: "",
      commands: "/weather, /time, /freezetime, /freezeweather, /morning, /noon, /evening, /night, /blackout",
      database: "ไม่มี (Single GlobalState.wcc replication)",
      perfSecurity: "0 steady-state network broadcasts — รองรับผู้เล่นจำนวนมากไม่กินแบนด์วิดท์",
      exports: "Server: SetWeatherTime(weather, hour, minute, freeze) | Local Override events",
      color: "sky",
      category: "Syntex_System",
      resource: "[Syntex_System] / syn_wcc",
      priority: "normal",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-wcc-1", text: "Single GlobalState.wcc + Deterministic Clock", done: true },
        { id: "ck-wcc-2", text: "15 สภาพอากาศ + Blackout + Local Override + 9 คำสั่งแอดมิน", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-fps-radar-marker",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_fpsboost, syn_hideradar & syn_marker — บูสต์เฟรม & เรดาร์",
      description:
        "3 ยูทิลิตี้ปรับแต่งภาพและ HUD:\n• syn_fpsboost: คำสั่ง /fpsboost ลดเงา/LOD (0.25)/ตัดความหนาแน่น NPC เพิ่ม FPS พร้อม Warzone PvP Clamp ปิดอัตโนมัติทันทีที่เข้า Warzone (Bucket 100–105) เพื่อความแฟร์ในการไฟต์\n• syn_hideradar: แสดงมินิแมพเฉพาะตอนนั่งตำแหน่งคนขับ (-1) ซ่อนตอนเดินเท้า/นั่งข้าง + ซ่อนหลอดเลือด GTA เดิม\n• syn_marker: พรีโหลดเท็กซ์เจอร์ micmarkerg.ytd ให้ระบบวงกลมไมค์/มาร์กเกอร์เรียกใช้ทันที",
      porRole: "Texture micmarkerg.ytd และการทำงานร่วมกับมินิแมพ",
      synRole: "ทำ Warzone PvP Fairness Clamp ใน syn_fpsboost และคุมการแสดงผลเรดาร์/สเกลฟอร์ม",
      moominRole: "",
      commands: "/fpsboost (เปิด/ปิดโหมดเพิ่ม FPS)",
      database: "ไม่มี (Client Utility Scripts)",
      perfSecurity: "Warzone Clamp เช็คที่ 2Hz ปิด FPS Boost อัตโนมัติในสนาม PvP ป้องกันได้เปรียบเรื่องเงา/ระยะมอง",
      exports: "Standalone Utilities",
      color: "mint",
      category: "Syntex_System",
      resource: "syn_fpsboost / syn_hideradar / syn_marker",
      priority: "normal",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-fr-1", text: "syn_fpsboost (/fpsboost) + ระบบตัดอัตโนมัติใน Warzone", done: true },
        { id: "ck-fr-2", text: "syn_hideradar (โชว์เรดาร์เฉพาะคนขับ) & syn_marker", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [Syntex_Vehicle_Core] ---
    {
      id: "card-done-vehicle-lock",
      columnId: "col-done",
      owners: ["syn"],
      title: "RR_vehicle_lock — ระบบล็อกรถ & กุญแจหลายระดับ (StateBag)",
      description:
        "ระบบล็อกรถและกุญแจ Server-Authoritative เชื่อมตรงกับ PZ_Inventory_Core\n• ปุ่มลัด [U] (ระยะ 25m): ใช้ StateBag 'rr_lock' แพ็กสถานะ+ลำดับในเลขเดียว แสดงท่ากดรีโมต, เสียงติ๊ด, กะพริบไฟหน้า/ไฟฉุกเฉิน (1 ครั้งล็อก / 2 ครั้งปลด ใน 35m)\n• กุญแจ 4 ระดับ: เจ้าของถาวร (owned_vehicles), รถหน่วยงาน/แก๊ง (ให้ต่อไม่ได้), กุญแจสำรองแชร์ได้สูงสุด 5 ดอก (ระยะ 3m), กุญแจชั่วคราว (ล้างตอนหลุด)\n• บล็อกการใช้งานตอนตาย/โดนใส่กุญแจมือ",
      porRole: "แสดงไอเทมกุญแจรถในแท็บ Vehicle ของ PZ_Inventory_Core",
      synRole: "Packed StateBag rr_lock, กุญแจ 4 ระดับเชื่อม owned_vehicles, Security cooldown & distance validation",
      moominRole: "",
      commands: "[U] ล็อก/ปลดล็อกรถ | Admin: /givekey [id] [plate], /removekey [id] [plate]",
      database: "อ่าน owned_vehicles (MariaDB) + Entity StateBag rr_lock & rr_plate",
      perfSecurity: "แพ็กสถานะในเลขเดียวลด StateBag traffic, Client ไม่มี export แจกกุญแจ, Cooldown 700–800ms",
      exports: "Client: ToggleLock, ToggleLockByPlate, HasKey, GetKeys | Server: 14 Exports (AddKey, GiveTempKey, GiveKeyFromInventory, OnVehiclePurchased ฯลฯ)",
      color: "yellow",
      category: "Syntex_Vehicle_Core",
      resource: "[Syntex_Vehicle_Core] / RR_vehicle_lock",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-vl-1", text: "Packed StateBag rr_lock + ท่ารีโมต/เสียง/ไฟกะพริบ 35m", done: true },
        { id: "ck-vl-2", text: "กุญแจ 4 ระดับ + ซิงค์เข้ากระเป๋า PZ_Inventory_Core", done: true },
        { id: "ck-vl-3", text: "คำสั่ง /givekey & /removekey + 14 Server Exports", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-legacyfuel",
      columnId: "col-done",
      owners: ["syn"],
      title: "LegacyFuel v2.0 — ปั๊มน้ำมัน 29 จุด, แกลลอน & กันปั๊มน้ำมัน",
      description:
        "ระบบน้ำมันที่เขียนใหม่เป็นโซนมาร์กเกอร์ 29 ปั๊มทั่วแมพ (รัศมี 10m, โชว์ Blip เฉพาะปั๊มใกล้สุด)\n• ปุ่ม [E] เติมน้ำมัน / ซื้อแกลลอน ($4,500) / เติมแกลลอน ($600), ปุ่ม [X] ยกเลิก\n• ฟิสิกส์น้ำมันใกล้หมด (≤7%): ลดแรงบิดนุ่มนวลลงเหลือ 0.12 และคุมความเร็วไม่เกิน 35 km/h โดยไม่ให้รถกระตุกเบรกกะทันหัน\n• ความปลอดภัยฝั่ง Server: ตรวจพิกัดปั๊ม 29 จุดฝั่ง Server, อัตราการเผาน้ำมันลดลงอย่างเดียว (กันโกงเติมฟรี), ซิงค์เข้า Entity(veh).state.fuel ให้ syn_carhud อ่านทันที",
      porRole: "",
      synRole: "Server-Authoritative Refuel/Consume/JerryCan, ป้องกันสปูฟค่าน้ำมัน และ StateBag Sync",
      moominRole: "",
      commands: "[E] เติมน้ำมัน / ซื้อแกลลอน | [X] ยกเลิก",
      database: "Entity StateBag (fuel) + _FUEL_LEVEL decor",
      perfSecurity: "Monotonic downward consumption sync, ตรวจพิกัดปั๊ม 29 จุด & ระยะรถ 12m ฝั่ง Server",
      exports: "Client: GetFuel(veh), SetFuel(veh, fuel)",
      color: "mint",
      category: "Syntex_Vehicle_Core",
      resource: "[Syntex_Vehicle_Core] / LegacyFuel",
      priority: "normal",
      pinned: false,
      rotation: -0.9,
      checklist: [
        { id: "ck-lf-1", text: "29 ปั๊มน้ำมัน + แกลลอน + ฟิสิกส์น้ำมันต่ำ ≤7%", done: true },
        { id: "ck-lf-2", text: "Server-Authoritative Refuel/Consume + StateBag Sync", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-vehicle-images",
      columnId: "col-done",
      owners: ["moomin", "syn"],
      title: "RR_vehicle_images — คลังภาพโมเดลรถกลาง 251 คัน (0.00ms)",
      description:
        "ทรัพยากร Static NUI Asset Cache ไร้สคริปต์ (0.00ms resmon)\n• เก็บภาพตัวอย่างโมเดลรถ .png ครบ 251 รุ่น (nui://RR_vehicle_images/images/<model>.png)\n• ใช้งานร่วมกันทั้งใน RR_garage และ RR_vehicleshop ลดการเก็บไฟล์ซ้ำซ้อน",
      porRole: "จัดเฟรมและมุมภาพให้เข้ากับการ์ดรถใน RR_garage & RR_vehicleshop",
      synRole: "จัดโครงสร้าง Static NUI Asset Cache กลางให้หลายสคริปต์ดึงใช้ร่วมกัน (0.00ms)",
      moominRole: "ถ่าย/เรนเดอร์ภาพโมเดลรถ 3D ครบ 251 คัน และอัปเดตภาพเมื่อมีรถ Add-on รุ่นใหม่เข้าเซิร์ฟเวอร์",
      commands: "ไม่มี (Static Image Cache)",
      database: "251 .png files",
      perfSecurity: "0.00ms resmon — ลดการเก็บรูปรถซ้ำซ้อนในหลายสคริปต์",
      exports: "เข้าถึงผ่าน nui://RR_vehicle_images/images/<model>.png",
      color: "lavender",
      category: "Syntex_Vehicle_Core",
      resource: "[Syntex_Vehicle_Core] / RR_vehicle_images",
      priority: "normal",
      pinned: false,
      rotation: 0.5,
      checklist: [
        { id: "ck-vi-1", text: "รวมรูปรถ 251 ไฟล์ PNG (Zero-Script 0.00ms)", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [ALL_StartUp] ---
    {
      id: "card-done-syn-queue",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_queue v2.0 — คิวเข้าเซิร์ฟ 11 ขั้น, Discord Whitelist & Web UI",
      description:
        "เกตเวย์รับผู้เล่นรองรับ 512+ สล็อต (ทำหน้าที่คุมสล็อตแทน hardcap)\n• บังคับเชื่อม License + Discord + Steam + Account Binding + Discord Whitelist (Fail-closed, ยศ Citizen / ADMIN 999k / DEV 999k)\n• วงจรเข้าเซิร์ฟ 11 ขั้น (WAITING → AUTH → QUEUED → RESOURCE_DOWNLOAD → MAP → ENTITY → CHAR → READY) ปล่อยคนเข้าอัตโนมัติตาม Server Hitch (35–75ms) และจำกัดคนดาวน์โหลดพร้อมกัน\n• สูตรแต้มคิว: ยศ + แต้ม DB + Reconnect Grace (5 นาที / หลุดแครช 10 นาที / รีเซิร์ฟ 15 นาที) + เวลารอ + หักแต้มสแปม\n• มี HTTP API + แดชบอร์ดแอดมิน Vue 3/Tailwind ล็อกอินผ่าน Discord OAuth2 + Adaptive Cards",
      porRole: "ปรับแต่งการ์ดข้อความ Adaptive Cards (presentCard/confirmCard) ได้ตามธีมเซิร์ฟ",
      synRole: "ดูแลสถาปัตยกรรม 11-Stage Queue, 4 ตาราง SQL, Write-behind Cache 10s, Hitch/Download Limiter และ OAuth2 Web API",
      moominRole: "",
      commands: "/queue_enable, /queue_addpoints, /queue_suspend, /queue_unsuspend, /queue_removepoint, /queue_points",
      database: "MariaDB: users_auth, queue_profiles, queue_accounts, queue_priority_points (async flush 10s)",
      perfSecurity: "HttpOnly Cookies + CSRF + CSPRNG, Fail-closed Discord Whitelist, จำกัดคนดาวน์โหลดพร้อมกัน 4–60 คน",
      exports: "Server: 17 Exports (getQueueCount, getQueueMetrics, addPermanentQueuePoints, suspendQueueAccount ฯลฯ)",
      color: "sky",
      category: "ALL_StartUp",
      resource: "[ALL_StartUp] / syn_queue",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-sq-1", text: "11-Stage Queue + Adaptive Hitch/Download Limiter", done: true },
        { id: "ck-sq-2", text: "Discord Whitelist/Priority + Account Binding + Reconnect Grace", done: true },
        { id: "ck-sq-3", text: "HTTP API + Vue 3 Admin Dashboard (Discord OAuth2) + 17 Exports", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-syn-watcher",
      columnId: "col-done",
      owners: ["syn"],
      title: "syn_watcher v1.1 — ตัวตรวจฝั่ง Client (0.01ms) & กับดัก DevTools",
      description:
        "สคริปต์ตรวจสอบฝั่ง Client คู่หูของ syn_guard (กิน 0.00–0.01ms, ไม่มีลูป Wait(0), ไม่เตะเอง ส่งหลักฐานให้ Server ตัดสิน)\n• 4 ขั้นตอนแบบสลับรอบ (ทุก 3.5 วิ / 1.5 วิเมื่อต้องสงสัย): เช็คแก้ขนาด Hitbox/ดาเมจ/เกราะ, เช็คกล้องผี/Night Vision/Spectate/ล่องหน, สแกน 14 Cheat Menu TXD (Eulen, RedEngine, Lynx ฯลฯ), เช็คการแอบหยุดสคริปต์\n• Salted FNV-1a Heartbeat ตอบ ping ของ syn_guard\n• Silent NUI DevTools Trap: ใช้ WebWorker ตรวจการเปิด DevTools แบบไม่สแปมคอนโซล",
      porRole: "",
      synRole: "พัฒนาและดูแล 4-Step Auditor (0.01ms), FNV-1a Heartbeat และ WebWorker DevTools Trap",
      moominRole: "",
      commands: "ไม่มี (Background Client Auditor)",
      database: "ส่งรายงานตรงเข้า syn_guard (syn_watcher:report)",
      perfSecurity: "0.00–0.01ms ไม่มี Wait(0), คูลดาวน์รายงาน 20 วิ/ชนิด, ไม่มีอำนาจเตะ/แบนเองฝั่ง Client",
      exports: "Events: syn_watcher:challenge/challengeAck, syn_watcher:report, syn_watcher:setSuspect",
      color: "peach",
      category: "ALL_StartUp",
      resource: "[ALL_StartUp] / syn_watcher",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-sw-1", text: "4-Step Auditor (Hitbox/Modifiers, Vision/Freecam, 14 Menu TXDs, Resource Stop)", done: true },
        { id: "ck-sw-2", text: "FNV-1a Heartbeat + WebWorker Silent DevTools Trap", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-rrc-spatial",
      columnId: "col-done",
      owners: ["syn"],
      title: "rrc_spatial — ตารางพิกัด 64m & Dynamic OneSync Culling",
      description:
        "สคริปต์ Server-only เพิ่มประสิทธิภาพเซิร์ฟเวอร์คนเยอะ\n• สร้าง 2D Spatial Hash Grid ขนาดช่องละ 64m แยกตาม Routing Bucket (อัปเดต 2Hz) ใช้ส่ง Event เฉพาะคนรอบข้างแบบ Pre-pack MsgPack ครั้งเดียว (ใช้อยู่ใน RRC_Skin_Core, MM_Skin_Skeleton, PZ_Skin_DCD, syn_menu_command)\n• Dynamic OneSync Culling อัตโนมัติ: 350m บนเครื่องบิน/ฮอ, 220m ในโซน Warzone (20, 100–108), 180m ทั่วไป",
      porRole: "",
      synRole: "ออกแบบ 64m Spatial Grid, Zero-Repack MsgPack EmitNearby และ Dynamic OneSync Culling ทั้งเซิร์ฟเวอร์",
      moominRole: "",
      commands: "ไม่มี (Server-only Performance Engine)",
      database: "In-Memory 2D Spatial Hash Grid (Refresh 500ms)",
      perfSecurity: "ลดความซับซ้อนจาก O(N²) เหลือ O(nearby), เรียก SetPlayerCullingRadius เฉพาะตอนค่าเปลี่ยน",
      exports: "Server: GetPlayersInRadius, EmitNearby, GetPlayerCoordsCached, GetPlayersInBucket",
      color: "mint",
      category: "ALL_StartUp",
      resource: "[ALL_StartUp] / rrc_spatial",
      priority: "normal",
      pinned: false,
      rotation: -0.8,
      checklist: [
        { id: "ck-sp-g1", text: "64m Spatial Hash Grid + Zero-Repack EmitNearby", done: true },
        { id: "ck-sp-g2", text: "Dynamic Culling Radius (180m / 220m Warzone / 350m Air)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-pma-voice",
      columnId: "col-done",
      owners: ["syn"],
      title: "pma-voice v7.0 (Customized) — เสียงพูด 3D, ว. และ 2D ในรถ",
      description:
        "ระบบเสียง OneSync Mumble ที่ปรับแต่งเฉพาะ Reruncommu:\n• Auto-Convar Boot: ตั้งค่าจาก config.lua + server_config.lua อัตโนมัติ (ระยะ 2.5/8/20m, ปุ่ม Z เปลี่ยนระยะ, ALT พูด ว., ปิด client setCall ให้เซิร์ฟเวอร์คุม 100%, Strict StateBag rate limit)\n• โมดูล custom_mumble_compat.lua: ซิงค์ระยะไมค์+สถานะพูดเข้า PZ_Information_Core, เสียง 2D คมชัดในรถ (0.00ms ตอนเดิน), รีเฟรชเสียงทันทีเมื่อสลับ World\n• ช่องวิทยุเฉพาะหน่วยงาน: 1–2 (LEO Tac), 3–4 (EMS Tac), ช่องทั่วไป 1–800 รองรับทศนิยม",
      porRole: "รับสถานะเสียงพูด/ระยะไมค์ไปแสดงบน PZ_Information_Core HUD",
      synRole: "Custom Auto-Convar Boot, Strict StateBag Security, 2D Vehicle Voice (0.00ms on-foot) และ Mumble Compat",
      moominRole: "",
      commands: "[Z] /cycleproximity, [Left ALT] +radiotalk, /vol, /muteply",
      database: "ไม่มี (OneSync Mumble + Replicated Convars)",
      perfSecurity: "allowClientSetCall=false, Strict StateBag rate limit 20/2s, Refresh 250ms→450ms idle",
      exports: "Server: setPlayerRadio, setPlayerCall, addChannelCheck, UpdatePlayerRoutingBucket | Client: setRadioChannel, setCallChannel, toggleMutePlayer ฯลฯ",
      color: "yellow",
      category: "ALL_StartUp",
      resource: "[ALL_StartUp] / pma-voice",
      priority: "normal",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-pv-1", text: "Auto-Convar Boot + Server-Authoritative Calls & Strict StateBag", done: true },
        { id: "ck-pv-2", text: "custom_mumble_compat (ซิงค์ PZ_Information_Core + 2D ในรถ + World Refresh)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-startup-infra",
      columnId: "col-done",
      owners: ["syn"],
      title: "โครงสร้างพื้นฐาน: oxmysql, ox_lib, cfxlua-require & Cfx Base",
      description:
        "แกนฐานข้อมูล ไลบรารี และตัวบูตเซิร์ฟเวอร์ใน [ALL_StartUp]:\n• oxmysql v2.14.3 (Node 22, MariaDB driver + Profiler UI)\n• ox_lib v3.42.2 + cfxlua-require v1.0.2 (Callbacks, Zones, Menus, TextUI, Notify, /ox_lib)\n• disableambientsounds: ปิดเสียงรอบเมือง/คลับ/วิทยุตำรวจ/12 Vehicle Scenarios + ปิดปุ่ม Q-Cover ทั่วเซิร์ฟ\n• sessionmanager + spawnmanager (ปรับ idle thread หลับ 5000ms)\n• hardcap: ตั้งใจปิดสคริปต์ไว้ใน manifest เพราะให้ syn_queue คุมสล็อตคนเข้าแทน (กันโดนเตะที่คนที่ 1001+)",
      porRole: "ใช้คอมโพเนนต์ ox_lib (TextUI / Context / Notify) ร่วมกับหน้า UI ต่างๆ",
      synRole: "ดูแล MariaDB driver (oxmysql), อัปเดต ox_lib/require, ปิด hardcap และจูน spawnmanager/ambient performance",
      moominRole: "",
      commands: "/ox_lib (ตั้งค่าภาษา/ตำแหน่งแจ้งเตือน), /cancelprogress, /zone",
      database: "oxmysql v2.14.3 (MariaDB Connection Pool)",
      perfSecurity: "ปิด hardcap กันชน syn_queue, spawnmanager idle 5000ms, ปิด Q-cover & ambient scenarios",
      exports: "oxmysql: MySQL.* | ox_lib: lib.* (@ox_lib/init.lua)",
      color: "lavender",
      category: "ALL_StartUp",
      resource: "oxmysql / ox_lib / cfxlua-require / Cfx Base",
      priority: "normal",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-si-1", text: "oxmysql v2.14.3 + ox_lib v3.42.2 + cfxlua-require v1.0.2", done: true },
        { id: "ck-si-2", text: "disableambientsounds (ปิดเสียงรบกวน + Q-Cover)", done: true },
        { id: "ck-si-3", text: "ปิด hardcap ให้ syn_queue คุม + จูน spawnmanager idle", done: true }
      ],
      updatedAt: "2026-12-14"
    },

    // --- [ESX_Server_Core] ---
    {
      id: "card-done-es-extended",
      columnId: "col-done",
      owners: ["syn"],
      title: "es_extended v1.13.4 (Optimized + Native Gang System)",
      description:
        "เฟรมเวิร์ก ESX Legacy ฉบับปรับเบา (ตัดโมดูลไม่ใช้ออกจาก manifest) พร้อมระบบแก๊งในตัว:\n• Native Gang System: สร้างตาราง gangs/gang_grades อัตโนมัติ, xPlayer.getGang/setGang, คำสั่ง /setgang, /refreshgangs, /gang, /setdim (/setbucket)\n• Server Security Config: เงินเริ่มต้น Bank $50,000, ปิด Paycheck, อนุญาตโอนเฉพาะเงินสด/เงินแดง (ห้ามโอน bank ตรง), จำกัด MaxGive 100M & MaxAmmo 9999, Webhook ผ่าน Convar\n• ปิด HUD GTA เดิมครบ 22 ช่อง, ปิดเด้งเลือดอัตโนมัติ/ดาวตำรวจ/NPC ดรอปปืน, เปิด PVP, MaxWeight 150",
      porRole: "ปิด HUD GTA เดิม 22 ช่องเพื่อให้ชุด PZ_Dynamic_Core แสดงผลแทนได้อย่างสะอาดตา",
      synRole: "Lightweight Build, สร้าง Native Gang System + SQL Migration, Server Anti-Exploit Policies & Convar Logging",
      moominRole: "",
      commands: "/setgang, /refreshgangs, /gang, /setdim, /setjob, /giveitem, /giveweapon, /setgroup, /noclip, /goto, /bring ฯลฯ",
      database: "MariaDB: users (+ gang/gang_grade), items, jobs, job_grades, gangs, gang_grades",
      perfSecurity: "ตัดโมดูลที่ไม่ใช้ออกจาก manifest, ปิดโอน bank ตรง, MaxGive 100M, MaxAmmo 9999, Webhook ผ่าน Convar",
      exports: "Shared: getSharedObject (ESX.CreateGang, ESX.Gangs, xPlayer.getGang/setGang ฯลฯ)",
      color: "mint",
      category: "ESX_Server_Core",
      resource: "[ESX_Server_Core] / es_extended",
      priority: "normal",
      pinned: false,
      rotation: 0.5,
      checklist: [
        { id: "ck-esx-1", text: "Lightweight Build + Native Gang System (/setgang, /gang)", done: true },
        { id: "ck-esx-2", text: "Server Anti-Exploit Policies + ปิด HUD GTA 22 ช่อง", done: true },
        { id: "ck-esx-3", text: "คำสั่งแอดมินครบ (/setjob, /setdim, /giveitem, /noclip ฯลฯ)", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-ambulancejob",
      columnId: "col-done",
      owners: ["syn"],
      title: "esx_ambulancejob v2.0 — ระบบหมอ, ตาย/ห่อศพ & เชื่อม RR/Warzone",
      description:
        "ระบบหมอและสถานะการตายที่รีแฟกเตอร์ใหม่หมด:\n• Server-Authoritative StateBag (isDead, bodybag): กันแกล้งตาย/กันล้างตายเอง + ห่อศพ xm_prop_body_bag ฝั่ง Client ไม่สแปมเน็ตเวิร์ก\n• เวลาเกิดใหม่: ปกติ 25 นาที / สั้น 2 นาที / ห่อศพ 45 นาที, ชุบฟื้น 140 HP (ใน Warzone 200 HP & ไม่ยิง DB is_dead)\n• กล้องหมุนตอนตาย (DeathCam) + ขออนุญาตพูดตอนตาย ([N] 60 วิ) + ลากศพ/ห่อศพ + UI หน้าจอตาย HTML\n• เชื่อมระบบเซิร์ฟครบ: RR_vehicleshop (GetVehicleShopConfig), RR_garage, RR_skin และ syn_guard AllowRevive/AllowTeleport",
      porRole: "ปรับแต่งหน้าจอ Death UI HTML (html/) และชุดเครื่องแบบหมอใน RR_skin",
      synRole: "Backend StateBag Death/Bodybag, Warzone-aware DB skip, Anti-self-revive token, เชื่อม RR_garage/vehicleshop/syn_guard",
      moominRole: "",
      commands: "[F6] /ambulance, /revive, /reviveall (Admin), /die | [N] ขออนุญาตพูดตอนตาย",
      database: "MariaDB: users.is_dead (ข้ามการเขียน DB เมื่ออยู่ใน Warzone เพื่อลดโหลด SQL)",
      perfSecurity: "ห่อศพเป็น local prop ตาม StateBag ลด network entities, คูลดาวน์รางวัลชุบคู่เดิม 300 วิ, บังคับใช้ medikit",
      exports: "Server: IsPlayerDead, ReviveFromItem, GetVehicleShopConfig",
      color: "pink",
      category: "ESX_Server_Core",
      resource: "[ESX_Server_Core] / esx_ambulancejob",
      priority: "normal",
      pinned: false,
      rotation: -0.7,
      checklist: [
        { id: "ck-amb-1", text: "StateBag Death/Bodybag + DeathCam + Dead Voice Consent (N)", done: true },
        { id: "ck-amb-2", text: "Warzone-Aware Revive (200 HP) + syn_guard Bridge", done: true },
        { id: "ck-amb-3", text: "เชื่อม RR_vehicleshop / RR_garage / RR_skin + รางวัลชุบ $700", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-rp-radio",
      columnId: "col-done",
      owners: ["syn"],
      title: "rp-radio v3.0 — วิทยุสื่อสาร NUI คุมสิทธิ์ช่องฝั่ง Server",
      description:
        "วิทยุสื่อสารพกพา (รีแฟกเตอร์ใหม่) เชื่อม pma-voice และกระเป๋า ESX\n• ปุ่มลัด: [Shift+L] หรือ /radio เปิด-ปิดวิทยุ, [E] เปิดเครื่อง, ลูกศรซ้าย-ขวาปรับคลื่น, [Enter] พิมพ์คลื่น, [Left ALT] กดพูด, [Tab] เปิด-ปิดเสียงคลิก\n• Server-Authoritative ACL: ต้องมีไอเทม radio หรือ rp_radio (โดนลบไอเทมเตะออกจากคลื่นทันที), คลื่น 1–800, ล็อกคลื่น 1–2 ตำรวจ (police/radio.leo) และ 3–4 หมอ (ambulance/radio.ems), แอดมิน Bypass ได้",
      porRole: "ปรับแต่งหน้าตาเครื่องวิทยุ NUI หากต้องการรีดีไซน์",
      synRole: "Backend Server ACL เชื่อม pma-voice (setGlobalRadioCheck / addChannelCheck) และเตะออกจากคลื่นเมื่อไม่มีไอเทม",
      moominRole: "",
      commands: "[Shift+L] / /radio | [E] เปิดเครื่อง | [Left ALT] พูด | [Tab] เสียงคลิก",
      database: "ESX Usable Items: radio, rp_radio",
      perfSecurity: "บังคับเช็คไอเทม & อาชีพฝั่ง Server ทุกครั้งที่เปลี่ยนคลื่น ป้องกันแอบดักฟังคลื่นหน่วยงาน",
      exports: "Client (10): AddPrivateFrequency, GivePlayerAccessToFrequency, IsRadioOpen, IsRadioOn, GetRadioChannel ฯลฯ",
      color: "sky",
      category: "ESX_Server_Core",
      resource: "[ESX_Server_Core] / rp-radio",
      priority: "normal",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-rad-1", text: "วิทยุ NUI [Shift+L] / /radio + คีย์ลัดครบ", done: true },
        { id: "ck-rad-2", text: "Server ACL ช่องตำรวจ/หมอ (1–4) + บังคับมีไอเทม radio", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-esx-society-addon",
      columnId: "col-done",
      owners: ["syn"],
      title: "esx_society, esx_addonaccount & esx_addoninventory (Hardened)",
      description:
        "ระบบกองทุนหน่วยงาน ตู้เซฟ และการบริหารพนักงาน (เสริมความปลอดภัยฝั่ง Server แล้วทั้งหมด):\n• esx_society: เมนูหัวหน้า (รับ/ไล่ออก, เลื่อนขั้น, ปรับเงินเดือน 0–3,500, ถอน/ฝาก/ฟอกสูงสุด 10M, การาจหน่วยงานสูงสุด 100 คัน) + เช็คจำนวนเต็มบวก + แบ่งหน้าค้นหา\n• esx_addonaccount & esx_addoninventory: ปิดช่องโหว่กัน Client ยิง Event ปลอม (ตรวจ source Guard บน esx:playerLoaded / refreshAccounts)",
      porRole: "",
      synRole: "ย้าย Limit & Boss Grades ไป server_config.lua, ตรวจจำนวนเต็มบวก และอุดช่องโหว่ Client Spoof Event",
      moominRole: "",
      commands: "เปิดผ่านจุด Boss Menu ของแต่ละหน่วยงาน",
      database: "MariaDB: addon_account, addon_account_data, addon_inventory, addon_inventory_items",
      perfSecurity: "จำกัดเงินเดือน ≤3500, ถอน/ฝาก ≤10M, การาจ ≤100 คัน, แบ่งหน้าค้นหาพนักงาน, Source Guard กันยิง Event ปลอม",
      exports: "Server: GetSociety, registerSociety, GetSharedAccount, AddSharedAccount, GetSharedInventory",
      color: "yellow",
      category: "ESX_Server_Core",
      resource: "esx_society / addonaccount / addoninventory",
      priority: "normal",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-soc-1", text: "esx_society เสริม Server Limit & Boss Grade Check", done: true },
        { id: "ck-soc-2", text: "esx_addonaccount & addoninventory กัน Client Spoof Event", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-esx-identity-skin",
      columnId: "col-done",
      owners: ["syn"],
      title: "esx_identity (Vue 3) & skinchanger — ลงทะเบียนตัวละคร & โครงหน้า",
      description:
        "• esx_identity (v1.13.4, Vue 3/Vite): หน้าลงทะเบียนชื่อ-นามสกุล, วันเกิด (DD/MM/YYYY), เพศ, ส่วนสูง (120–220 ซม.) ย้ายกฎตรวจไปไว้ server_config.lua + เพิ่มคูลดาวน์สมัคร 3 วินาทีกันสแปม เชื่อมเปิด RR_skin ทันทีหลังสมัคร\n• skinchanger (v1.13.4): โมดูลประยุกต์โครงหน้า, สีผิว, ทรงผม, เสื้อผ้า และพร็อพทั้งหมดบนตัวละคร Freemode (ใช้คู่กับ RR_skin และ RRC_Warzone)",
      porRole: "ปรับแต่งธีมหน้าลงทะเบียน Vue 3 และทำงานร่วมกับ RR_skin",
      synRole: "ย้ายกฎ Validate ลง server_config.lua, เสริม Rate-limit 3 วิ และเชื่อมตาราง users",
      moominRole: "",
      commands: "เปิดอัตโนมัติสำหรับผู้เล่นใหม่ (Debug: /char, /chardel)",
      database: "MariaDB: users (firstname, lastname, dateofbirth, sex, height)",
      perfSecurity: "Server-only validation rules + 3000ms registration rate-limit per player",
      exports: "skinchanger: GetSkin, GetMaxVals, LoadSkin, GetData, LoadClothes, Change",
      color: "peach",
      category: "ESX_Server_Core",
      resource: "[ESX_Server_Core] / esx_identity & skinchanger",
      priority: "normal",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-id-1", text: "esx_identity Vue 3 + Server Validation + Rate Limit 3s", done: true },
        { id: "ck-id-2", text: "skinchanger v1.13.4 ครบทุกหมวดหน้า/ชุด/พร็อพ", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-esx-ui-utils",
      columnId: "col-done",
      owners: ["syn"],
      title: "ESX UI Pack & Utilities (8 Resources: Menu/Context/Notify/Cron)",
      description:
        "ชุด UI มาตรฐาน ESX Legacy 1.13.4 + เสริม onResourceStop ปลดล็อกเมาส์/NUI อัตโนมัติไม่ให้ค้างเมื่อรีสคริปต์:\n• เมนู 4 แบบ: esx_menu_default (React/TS), esx_menu_dialog, esx_menu_list, esx_context (กด Alt โฟกัส)\n• แจ้งเตือน & โหลด: esx_notify (ขวา-กลาง + เสียง), esx_progressbar (กด Back ยกเลิก + ปลดแช่แข็งตอนรี), esx_textui (SecureNetEvent)\n• cron: ตัวตั้งเวลารันงานตามนาฬิกาเซิร์ฟเวอร์ (cron:runAt)",
      porRole: "รองรับการเปลี่ยนสไตล์ UI ของ esx_notify / esx_menu_default เพิ่มเติมในอนาคต",
      synRole: "บำรุงรักษา ESX Legacy 1.13.4 Core UI, เพิ่ม onResourceStop Focus Cleanup และ cron scheduler",
      moominRole: "",
      commands: "[LMENU] โฟกัส esx_context | [BACK] ยกเลิก esx_progressbar",
      database: "ไม่มี (Core Client NUI + Server Cron)",
      perfSecurity: "เพิ่ม onResourceStop cleanup ทุกตัว ป้องกันเมาส์ค้าง/ตัวละครแช่แข็งเวลา restart สคริปต์",
      exports: "esx_context: Open/Close | esx_notify: Notify | esx_progressbar: Progressbar | esx_textui: TextUI/HideUI",
      color: "lavender",
      category: "ESX_Server_Core",
      resource: "esx_menu_* / context / notify / progressbar / textui / cron",
      priority: "normal",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-eu-1", text: "esx_menu_default / dialog / list / esx_context + NUI Focus Cleanup", done: true },
        { id: "ck-eu-2", text: "esx_notify / esx_progressbar / esx_textui / cron", done: true }
      ],
      updatedAt: "2026-12-14"
    }
  ]
};


export const RRC_BOARD_TEMPLATES = {
  kanban: {
    name: "Kanban มาตรฐาน (4 คอลัมน์)",
    columns: [
      { id: "col-todo", title: "ไอเดีย / รอทำ", emoji: "💡", accent: "#f59e0b" },
      { id: "col-doing", title: "กำลังดำเนินการ", emoji: "🛠️", accent: "#3b82f6" },
      { id: "col-test", title: "รอตรวจสอบ / เทส", emoji: "🧪", accent: "#a855f7" },
      { id: "col-done", title: "เสร็จแล้ว", emoji: "✅", accent: "#10b981" }
    ]
  },
  sprint: {
    name: "Bug & Sprint Tracker (5 คอลัมน์)",
    columns: [
      { id: "col-backlog", title: "Backlog", emoji: "📥", accent: "#64748b" },
      { id: "col-bug", title: "บั๊กด่วน", emoji: "🔥", accent: "#ef4444" },
      { id: "col-fixing", title: "กำลังแก้", emoji: "🔧", accent: "#3b82f6" },
      { id: "col-qa", title: "QA / เทส", emoji: "🧪", accent: "#a855f7" },
      { id: "col-done", title: "อัปขึ้นเซิร์ฟแล้ว", emoji: "🚀", accent: "#10b981" }
    ]
  },
  asset3d: {
    name: "3D Asset & Model Pipeline (5 คอลัมน์)",
    columns: [
      { id: "col-brief", title: "บรีฟ / คอนเซปต์", emoji: "📝", accent: "#f59e0b" },
      { id: "col-model", title: "ปั้นโมเดล 3D", emoji: "🧊", accent: "#ea580c" },
      { id: "col-tex", title: "ทำ Texture / Meta", emoji: "🎨", accent: "#ec4899" },
      { id: "col-ingame", title: "เทสในเกม", emoji: "🎮", accent: "#8b5cf6" },
      { id: "col-done", title: "พร้อมลงเซิร์ฟ", emoji: "✅", accent: "#10b981" }
    ]
  },
  blank: {
    name: "บอร์ดเปล่า (2 คอลัมน์)",
    columns: [
      { id: "col-todo", title: "รายการงาน", emoji: "📌", accent: "#3b82f6" },
      { id: "col-done", title: "เสร็จแล้ว", emoji: "✅", accent: "#10b981" }
    ]
  }
};
