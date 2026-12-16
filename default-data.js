window.RRC_DEFAULT_BOARD = {
  boardTitle: "Reruncommu Dev Board",
  boardSubtitle: "บอร์ด Post-it ติดตามระบบเซิร์ฟเวอร์ — สไตล์ Trello",
  theme: "studio", // "studio" | "cork" | "dark"
  columns: [
    { id: "col-todo", title: "ไอเดีย / รอทำ", emoji: "💡", accent: "#f59e0b" },
    { id: "col-doing", title: "กำลังพัฒนา", emoji: "🛠️", accent: "#3b82f6" },
    { id: "col-test", title: "รอเทส / แก้บั๊ก", emoji: "🧪", accent: "#a855f7" },
    { id: "col-done", title: "ทำเสร็จแล้ว", emoji: "✅", accent: "#10b981" }
  ],
  cards: [
    // === TODO ===
    {
      id: "card-todo-1",
      columnId: "col-todo",
      title: "ระบบกิจกรรม & Event ประจำสัปดาห์",
      description: "วางแผนระบบจัดกิจกรรมในเซิร์ฟเวอร์ แจกของรางวัลอัตโนมัติ และประกาศขึ้นหน้าจอ",
      color: "yellow",
      category: "Zone",
      resource: "[RRC_Zone]",
      priority: "normal",
      assignee: "Team",
      pinned: false,
      rotation: -1.1,
      checklist: [
        { id: "ck-t1-1", text: "ออกแบบกติกาและโซนจัดกิจกรรม", done: false },
        { id: "ck-t1-2", text: "ทำระบบแจกไอเทมรางวัลอัตโนมัติ", done: false },
        { id: "ck-t1-3", text: "เชื่อมแจ้งเตือนเข้า PZ_Dynamic_Island", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-todo-2",
      columnId: "col-todo",
      title: "คู่มือผู้เล่นใหม่ & Onboarding UI",
      description: "หน้าจอแนะนำปุ่มกดสำคัญ คำสั่งพื้นฐาน และโซนสำคัญสำหรับผู้เล่นที่เข้าเซิร์ฟครั้งแรก",
      color: "lavender",
      category: "UI / HUD",
      resource: "[PZ_Menu]",
      priority: "low",
      assignee: "Por",
      pinned: false,
      rotation: 0.9,
      checklist: [
        { id: "ck-t2-1", text: "รวมปุ่มคีย์ลัดทั้งหมดของเซิร์ฟเวอร์", done: false },
        { id: "ck-t2-2", text: "ออกแบบการ์ดแนะนำระบบสำคัญ", done: false }
      ],
      updatedAt: "2026-12-16"
    },

    // === IN PROGRESS ===
    {
      id: "card-doing-1",
      columnId: "col-doing",
      title: "Optimize Resource & Problem Diagnostic",
      description: "ไล่ตรวจ resmon, แก้ปัญหาสคริปต์กินสเปค และทำความสะอาดโค้ดในสาขา optimize ล่าสุด",
      color: "sky",
      category: "Core",
      resource: "All Resources",
      priority: "high",
      assignee: "Team",
      pinned: true,
      rotation: -0.7,
      checklist: [
        { id: "ck-d1-1", text: "รัน problem diagnostic ตรวจ warning/error", done: true },
        { id: "ck-d1-2", text: "ปรับมาตรฐานชื่อไฟล์ PZ- ทุกสคริปต์", done: true },
        { id: "ck-d1-3", text: "เช็ค resmon ตอนผู้เล่นออนไลน์พร้อมกัน", done: false }
      ],
      updatedAt: "2026-12-16"
    },

    // === TESTING / FIX ===
    {
      id: "card-test-1",
      columnId: "col-test",
      title: "RR_garage — UX/UI ใหม่ & Startup Fix",
      description: "อัปเดต UX/UI การาจใหม่ และแก้บั๊ก callable table MySQL.ready ใน startup watchdog",
      color: "peach",
      category: "Vehicle",
      resource: "RR_garage",
      priority: "high",
      assignee: "Syn",
      pinned: true,
      rotation: 1.0,
      checklist: [
        { id: "ck-ts1-1", text: "ปรับ UX/UI หน้าเลือกและเบิกรถ", done: true },
        { id: "ck-ts1-2", text: "แก้รองรับ callable table MySQL.ready", done: true },
        { id: "ck-ts1-3", text: "ทดสอบเปิด-ปิดเซิร์ฟเวอร์และเบิกรถจริง", done: false }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-test-2",
      columnId: "col-test",
      title: "PZ_Skinzone & Warzone World Visibility",
      description: "สนามเทสอาวุธและสกิน (Trial Skin API) พร้อมปรับการมองเห็น NPC และ World ใน Warzone",
      color: "pink",
      category: "Zone",
      resource: "PZ_Skinzone / RRC_Warzone",
      priority: "normal",
      assignee: "Por",
      pinned: false,
      rotation: -0.9,
      checklist: [
        { id: "ck-ts2-1", text: "เชื่อม Trial Skin API ใน RRC_Skin_Core", done: true },
        { id: "ck-ts2-2", text: "เพิ่ม Skinzone world ใน PZ_Teleport_Core", done: true },
        { id: "ck-ts2-3", text: "เช็คชุด NPC และการซิงค์ข้าม World", done: false }
      ],
      updatedAt: "2026-12-14"
    },

    // === DONE ===
    {
      id: "card-done-1",
      columnId: "col-done",
      title: "ระบบ Core, ESX & Startup Guard",
      description: "โครงสร้างหลักเซิร์ฟเวอร์ ESX, ฐานข้อมูล oxmysql, เสียง pma-voice, ระบบคิว และตัวป้องกัน",
      color: "mint",
      category: "Core",
      resource: "[ALL_StartUp] / [ESX_Server_Core]",
      priority: "normal",
      assignee: "Team",
      pinned: false,
      rotation: 0.6,
      checklist: [
        { id: "ck-dn1-1", text: "es_extended + oxmysql + ox_lib", done: true },
        { id: "ck-dn1-2", text: "pma-voice + rp-radio", done: true },
        { id: "ck-dn1-3", text: "syn_queue + syn_guard + syn_watcher", done: true },
        { id: "ck-dn1-4", text: "rrc_spatial + ambulancejob + society", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-2",
      columnId: "col-done",
      title: "ระบบ Dynamic HUD & Inventory",
      description: "กระเป๋า, แถบเลือด, Dynamic Island, แถบโหลด Progress และหน้าจอข้อมูลผู้เล่น",
      color: "yellow",
      category: "UI / HUD",
      resource: "[PZ_Dynamic_Core]",
      priority: "normal",
      assignee: "Por",
      pinned: false,
      rotation: -1.0,
      checklist: [
        { id: "ck-dn2-1", text: "PZ_Inventory_Core", done: true },
        { id: "ck-dn2-2", text: "PZ_HealthBar_Core & PZ_Noti_Progress", done: true },
        { id: "ck-dn2-3", text: "PZ_Dynamic_Island & PZ_Information_Core", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-3",
      columnId: "col-done",
      title: "ระบบเมนูผู้เล่น & แอดมิน",
      description: "เพิ่ม PZ_Menu_Player, อัปเดต PZ_Menu_Admin และเมนูคำสั่ง syn_menu_command",
      color: "sky",
      category: "Menu",
      resource: "[PZ_Menu]",
      priority: "normal",
      assignee: "Por",
      pinned: false,
      rotation: 0.8,
      checklist: [
        { id: "ck-dn3-1", text: "PZ_Menu_Player", done: true },
        { id: "ck-dn3-2", text: "PZ_Menu_Admin", done: true },
        { id: "ck-dn3-3", text: "syn_menu_command", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-4",
      columnId: "col-done",
      title: "ระบบวาป AFK, Scoreboard & Profile",
      description: "จุดวาป AFK01-AFK89, โปรไฟล์ผู้เล่น, Discord RPC, แจ้งเตือนรีเซิร์ฟ และระบบไอเทม",
      color: "mint",
      category: "System",
      resource: "[PZ_System]",
      priority: "normal",
      assignee: "Por",
      pinned: false,
      rotation: -0.6,
      checklist: [
        { id: "ck-dn4-1", text: "PZ_Teleport_Core (AFK01-AFK89)", done: true },
        { id: "ck-dn4-2", text: "PZ_ScoreBoard & PZ_UserProfiles", done: true },
        { id: "ck-dn4-3", text: "PZ_DiscordRPC, PZ_Restart_Noti, PZ_Item_Core", done: true }
      ],
      updatedAt: "2026-12-16"
    },
    {
      id: "card-done-5",
      columnId: "col-done",
      title: "ระบบสกิน อาวุธ & เสื้อผ้าแฟชั่น",
      description: "ระบบแต่งตัว RR_skin, สกินอาวุธ RRC_Skin_Core และชุด Citizen/Fam/Gang/RRCommu ครบเซ็ต",
      color: "pink",
      category: "Cloth / Skin",
      resource: "[PZ_Cloth] / [RRC_Model]",
      priority: "normal",
      assignee: "Por",
      pinned: false,
      rotation: 1.1,
      checklist: [
        { id: "ck-dn5-1", text: "RR_skin & skin_texture & eye_color", done: true },
        { id: "ck-dn5-2", text: "RRC_Skin_Core & PZ_Weapon_Classic", done: true },
        { id: "ck-dn5-3", text: "ชุด Citizen / Fam / Gang / RRCommu / DEV", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-6",
      columnId: "col-done",
      title: "ระบบ Combat & ป้องกันการโกง",
      description: "ดาเมจอาวุธ, สถานะสุขภาพ, ไอเทมสายไฟต์, syn_hole และตัวกันโปรสายไฟต์",
      color: "peach",
      category: "Combat",
      resource: "[Syntax_Combat]",
      priority: "normal",
      assignee: "Syn",
      pinned: false,
      rotation: -0.8,
      checklist: [
        { id: "ck-dn6-1", text: "syn_combatguard & syn_damage", done: true },
        { id: "ck-dn6-2", text: "syn_healthstate & syn_hole", done: true },
        { id: "ck-dn6-3", text: "syn_item_combat", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-7",
      columnId: "col-done",
      title: "ระบบโทรศัพท์ & เสียง (Phone)",
      description: "โทรศัพท์ syn_phone พร้อมถ่ายรูป screenshot-basic และเปิดเสียง xsound",
      color: "lavender",
      category: "Phone",
      resource: "[Syntax_Phone]",
      priority: "normal",
      assignee: "Syn",
      pinned: false,
      rotation: 0.7,
      checklist: [
        { id: "ck-dn7-1", text: "syn_phone", done: true },
        { id: "ck-dn7-2", text: "screenshot-basic & xsound", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-8",
      columnId: "col-done",
      title: "ระบบร้านรถ ล็อกรถ & น้ำมัน",
      description: "ร้านขายรถ RR_vehicleshop, ล็อกรถ, รูปรถ, ระบบน้ำมัน LegacyFuel และ Prop การาจ",
      color: "yellow",
      category: "Vehicle",
      resource: "[Syntex_Vehicle_Core]",
      priority: "normal",
      assignee: "Syn",
      pinned: false,
      rotation: -0.5,
      checklist: [
        { id: "ck-dn8-1", text: "RR_vehicleshop & RR_vehicle_images", done: true },
        { id: "ck-dn8-2", text: "RR_vehicle_lock & LegacyFuel", done: true },
        { id: "ck-dn8-3", text: "RR_garageprop", done: true }
      ],
      updatedAt: "2026-12-14"
    },
    {
      id: "card-done-9",
      columnId: "col-done",
      title: "ระบบแผนที่, ไมล์รถ & FPS Boost",
      description: "แมพ SciFi, แสงออโรร่า, หน้าโหลด, ไมล์รถ, มินิแมพ, มาร์กเกอร์ และบูสต์เฟรมเรต",
      color: "mint",
      category: "Map",
      resource: "[RRC_Map] / [Syntex_System]",
      priority: "normal",
      assignee: "Team",
      pinned: false,
      rotation: 0.9,
      checklist: [
        { id: "ck-dn9-1", text: "PZ_Map_SciFi, RR_aurora, bob74_ipl", done: true },
        { id: "ck-dn9-2", text: "syn_carhud, syn_minimap, syn_hideradar", done: true },
        { id: "ck-dn9-3", text: "syn_fpsboost, syn_loading, syn_marker, syn_wcc", done: true }
      ],
      updatedAt: "2026-12-14"
    }
  ]
};
