// ============================================================================
// Production Board Templates, Classroom Presets & Role Helpers
// ============================================================================

export const ROLE_PRESETS = [
  { id: 'instructor', label: 'อาจารย์ผู้สอน', description: 'สร้างห้องเรียน ตรวจงาน และควบคุมสิทธิ์บอร์ด', isInstructor: true },
  { id: 'student', label: 'นักศึกษา', description: 'เข้าร่วมห้องเรียน แปะไอเดีย และส่งงานกลุ่ม', isInstructor: false },
  { id: 'ta', label: 'ผู้ช่วยสอน (TA)', description: 'ช่วยดูแลคลาส ตรวจเช็กและให้คำแนะนำ', isInstructor: true },
  { id: 'member', label: 'ทีมงาน / อื่นๆ', description: 'กำหนดบทบาทเองสำหรับทีมทั่วไป', isInstructor: false }
];

export function isInstructorRole(roleTag = '') {
  const s = String(roleTag || '').trim().toLowerCase();
  if (!s) return false;
  return /(อาจารย์|ผู้สอน|ครู|อ\.|ดร\.|ผศ\.|รศ\.|ศ\.|ผู้ช่วยสอน|instructor|teacher|lecturer|prof|\bta\b)/.test(s);
}

export const BOARD_TEMPLATES = {
  classroom_brainstorm: {
    name: 'ระดมสมองในห้องเรียน',
    tag: 'ห้องเรียน',
    description: 'ให้นักศึกษาแปะไอเดียร่วมกัน และสรุปประเด็นหน้าชั้นเรียน',
    columns: [
      { id: 'col-prompt', title: 'โจทย์ / ประเด็นหลัก', emoji: '', accent: '#0066cc' },
      { id: 'col-ideas', title: 'ไอเดียจากนักศึกษา', emoji: '', accent: '#d97706' },
      { id: 'col-discuss', title: 'กำลังอภิปราย', emoji: '', accent: '#7c3aed' },
      { id: 'col-done', title: 'สรุปบทเรียน', emoji: '', accent: '#059669' }
    ]
  },
  classroom_lab: {
    name: 'งานกลุ่ม & ส่งการบ้าน',
    tag: 'ห้องเรียน',
    description: 'ติดตามความคืบหน้าโปรเจกต์รายวิชา พร้อมช่องส่งตรวจให้อาจารย์',
    columns: [
      { id: 'col-assigned', title: 'มอบหมายงาน', emoji: '', accent: '#64748b' },
      { id: 'col-doing', title: 'กำลังดำเนินการ', emoji: '', accent: '#0066cc' },
      { id: 'col-review', title: 'ส่งตรวจ (รออาจารย์)', emoji: '', accent: '#d97706' },
      { id: 'col-done', title: 'ตรวจแล้ว / ผ่าน', emoji: '', accent: '#059669' }
    ]
  },
  classroom_qa: {
    name: 'ถาม-ตอบ & Exit Ticket',
    tag: 'ห้องเรียน',
    description: 'เช็กความเข้าใจท้ายคาบ รวบรวมคำถามและหัวข้อที่อยากให้ทบทวน',
    columns: [
      { id: 'col-question', title: 'คำถามที่สงสัย', emoji: '', accent: '#dc2626' },
      { id: 'col-review', title: 'อยากให้ทบทวนเพิ่ม', emoji: '', accent: '#d97706' },
      { id: 'col-gotit', title: 'หัวข้อที่เข้าใจแล้ว', emoji: '', accent: '#0284c7' },
      { id: 'col-done', title: 'อาจารย์ตอบแล้ว', emoji: '', accent: '#059669' }
    ]
  },
  kanban: {
    name: 'Kanban มาตรฐาน',
    tag: 'โปรเจกต์',
    description: 'ติดตามสถานะงานทั่วไปตั้งแต่เริ่มต้นจนส่งมอบ',
    columns: [
      { id: 'col-todo', title: 'รอทำ (To Do)', emoji: '', accent: '#d97706' },
      { id: 'col-doing', title: 'กำลังทำ (In Progress)', emoji: '', accent: '#0066cc' },
      { id: 'col-review', title: 'รอตรวจสอบ (Review)', emoji: '', accent: '#7c3aed' },
      { id: 'col-done', title: 'เสร็จแล้ว (Done)', emoji: '', accent: '#059669' }
    ]
  },
  sprint: {
    name: 'Sprint & Bug Tracker',
    tag: 'พัฒนาซอฟต์แวร์',
    description: 'จัดลำดับ Backlog แก้บั๊ก และทดสอบก่อนปล่อยใช้งาน',
    columns: [
      { id: 'col-backlog', title: 'Backlog', emoji: '', accent: '#64748b' },
      { id: 'col-bug', title: 'บั๊กด่วน', emoji: '', accent: '#dc2626' },
      { id: 'col-fixing', title: 'กำลังแก้', emoji: '', accent: '#0066cc' },
      { id: 'col-qa', title: 'QA / ทดสอบ', emoji: '', accent: '#7c3aed' },
      { id: 'col-done', title: 'ปล่อยใช้งานแล้ว', emoji: '', accent: '#059669' }
    ]
  },
  creative: {
    name: 'Design & Studio Pipeline',
    tag: 'ออกแบบ',
    description: 'ลำดับงานออกแบบ UX/UI, สื่อการสอน และชิ้นงานสร้างสรรค์',
    columns: [
      { id: 'col-brief', title: 'บรีฟ / คอนเซปต์', emoji: '', accent: '#d97706' },
      { id: 'col-wip', title: 'กำลังสร้างชิ้นงาน', emoji: '', accent: '#db2777' },
      { id: 'col-polish', title: 'ปรับรายละเอียด', emoji: '', accent: '#7c3aed' },
      { id: 'col-approve', title: 'รอตรวจอนุมัติ', emoji: '', accent: '#0284c7' },
      { id: 'col-done', title: 'ส่งมอบแล้ว', emoji: '', accent: '#059669' }
    ]
  },
  blank: {
    name: 'บอร์ดเปล่า (2 คอลัมน์)',
    tag: 'กำหนดเอง',
    description: 'เริ่มต้นแบบเรียบง่าย เพิ่มหรือจัดเรียงคอลัมน์เองได้อิสระ',
    columns: [
      { id: 'col-todo', title: 'รายการงาน', emoji: '', accent: '#0066cc' },
      { id: 'col-done', title: 'เสร็จแล้ว', emoji: '', accent: '#059669' }
    ]
  }
};

export const AVATAR_PRESETS = [
  { emoji: 'A', color: '#0066cc', label: 'Cobalt' },
  { emoji: 'B', color: '#059669', label: 'Emerald' },
  { emoji: 'C', color: '#7c3aed', label: 'Violet' },
  { emoji: 'D', color: '#d97706', label: 'Amber' },
  { emoji: 'E', color: '#db2777', label: 'Rose' },
  { emoji: 'F', color: '#0284c7', label: 'Sky' },
  { emoji: 'G', color: '#ea580c', label: 'Terracotta' },
  { emoji: 'H', color: '#334155', label: 'Slate' }
];

export function getAvatarInitials(displayName = '') {
  const clean = String(displayName || '').trim();
  if (!clean) return 'U';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}
