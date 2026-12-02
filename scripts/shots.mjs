// Every screenshot in the manual. Format and rules: ai-knowledge/capture-guide.md
// Shots may open dialogs and change values on screen, but never save.

const btn = (name, exact = false) => (p) => p.getByRole('button', { name, exact });
const ctl = (t) => (p) => p.locator('a, button').filter({ hasText: t });
const text = (t, exact = true) => (p) => p.getByText(t, { exact });
const dialog = (p) => p.getByRole('dialog');
const click = (loc) => async (p) => {
	await loc(p).first().click();
	await p.waitForTimeout(500);
};
const tall = { width: 1280, height: 1000 };

// Wizard: pick the first program found for a query, then go to step n (2-4).
const wizardTo = (step) => async (p) => {
	await p.getByRole('button', { name: 'เพิ่มคณะเป้าหมาย' }).click();
	await p.getByLabel('ค้นหาหลักสูตร').fill('วิศวะ คอม จุฬา');
	await p.waitForTimeout(800);
	await p.getByRole('button', { name: /^เพิ่ม / }).first().click();
	await p.getByRole('button', { name: 'เสร็จ' }).click();
	for (let s = 2; s <= step; s++) {
		if (s === 4) {
			await p.getByRole('combobox').first().click();
			await p.getByRole('option').first().click();
		}
		await p.getByRole('button', { name: 'ถัดไป' }).click();
		await p.waitForTimeout(800);
	}
};

// Change one course's video speed on screen (not saved) so the save button shows.
const unsavedEdit = async (p) => {
	await p.getByText('A-Level ฟิสิกส์', { exact: true }).first().click();
	await p.waitForTimeout(500);
	await p.getByLabel('ความเร็ววิดีโอ').focus();
	await p.keyboard.press('ArrowRight');
	await p.keyboard.press('Escape');
	await p.waitForTimeout(400);
};

export const shots = [
	// ---------- เริ่มที่นี่ ----------
	{
		name: 'start/staff-home',
		path: '/students',
		scroll: false,
		arrows: [
			// Header links sit side by side: arrows come up from below so badges don't cover them.
			{ head: '179,48', tail: '179,150' },
			{ head: '251,48', tail: '290,150' },
			{ head: '1200,48', tail: '1200,150' },
		],
	},
	{
		name: 'start/account-menu',
		path: '/students',
		scroll: false,
		before: click(btn('Account')),
		arrows: [{ locate: text('ธีม'), label: 'สว่าง / มืด' }],
		clip: { x: 680, y: 0, width: 600, height: 380 },
	},
	{
		name: 'start/login',
		as: 'guest',
		path: '/login',
		scroll: false,
		arrows: [
			{ locate: (p) => p.locator('input[type=email]'), label: '1' },
			{ locate: (p) => p.locator('input[type=password]'), label: '2' },
			{ locate: (p) => p.locator('button[type=submit]'), label: '3' },
		],
	},

	// ---------- Path ของพี่ ----------
	{
		name: 'my-paths/list',
		path: '/paths',
		scroll: false,
		arrows: [
			{ locate: ctl('สร้าง Path'), label: 'สร้าง Path' },
			{ locate: text('ENG70'), label: 'code' },
		],
	},
	{
		name: 'my-paths/wizard-targets',
		path: '/create',
		scroll: false,
		arrows: [
			{ locate: text('เด็ก 70'), label: 'เลือกรอบสอบ' },
			{ locate: btn('เพิ่มคณะเป้าหมาย'), label: 'เพิ่มคณะ' },
		],
	},
	{
		name: 'my-paths/target-picker',
		path: '/create',
		viewport: tall,
		scroll: false,
		before: async (p) => {
			await p.getByRole('button', { name: 'เพิ่มคณะเป้าหมาย' }).click();
			await p.getByLabel('ค้นหาหลักสูตร').fill('วิศวะ คอม จุฬา');
			await p.waitForTimeout(800);
		},
		arrows: [
			{ locate: (p) => p.getByLabel('ค้นหาหลักสูตร'), label: '1' },
			{ locate: (p) => p.getByRole('button', { name: /^เพิ่ม / }), label: '2' },
		],
	},
	{
		name: 'my-paths/wizard-subjects',
		path: '/create',
		viewport: tall,
		scroll: false,
		before: wizardTo(2),
		arrows: [
			{ locate: text('มีคอร์ส'), label: 'วิชานี้มีคอร์ส' },
			{ locate: text('ใส่วิชาที่ไม่มีคอร์สลงในแผนด้วย'), label: 'ใส่วิชาไม่มีคอร์ส' },
		],
	},
	{
		name: 'my-paths/wizard-time',
		path: '/create',
		viewport: tall,
		scroll: false,
		before: wizardTo(3),
		arrows: [
			{ locate: (p) => p.getByRole('combobox').first(), label: 'ปฏิทินโรงเรียน' },
			{ locate: (p) => p.getByRole('slider').first(), label: 'ชม. ต่อวัน' },
		],
	},
	{
		name: 'my-paths/wizard-preview',
		path: '/create',
		viewport: tall,
		scroll: false,
		before: async (p) => {
			await wizardTo(4)(p);
			// Warnings and the create button sit under the plan: scroll them in.
			await p.getByRole('button', { name: 'สร้าง Path เพื่อเริ่มแก้ไข' }).scrollIntoViewIfNeeded();
			await p.waitForTimeout(400);
		},
		arrows: [
			{ locate: text('ควรรู้ก่อนสร้างแผน'), label: 'คำเตือน' },
			{ locate: btn('สร้าง Path เพื่อเริ่มแก้ไข'), label: 'สร้าง' },
		],
	},
	{
		name: 'my-paths/path-editor',
		path: (ctx) => ctx.path('ENG70'),
		scroll: false,
		arrows: [
			{ locate: btn('แก้ชื่อ Path'), label: '1' },
			{ locate: btn('Code'), label: '2' },
			{ locate: text('All'), label: '3' },
			{ locate: btn('ปฏิทินการเรียน'), label: '4' },
		],
	},
	{
		name: 'my-paths/code-panel',
		path: (ctx) => ctx.path('ENG70'),
		scroll: false,
		before: click(btn('Code')),
		arrows: [
			{ locate: btn('คัดลอก'), label: 'คัดลอกส่งน้อง' },
			{ locate: btn('เปลี่ยนรหัส code'), label: 'ตั้ง code เอง' },
		],
		clip: { x: 640, y: 0, width: 640, height: 420 },
	},
	{
		name: 'my-paths/course-sheet',
		path: (ctx) => ctx.path('ENG70'),
		before: click(text('A-Level ฟิสิกส์')),
		arrows: [
			{ locate: (p) => p.getByLabel('ชั่วโมงต่อสัปดาห์'), label: 'ชม. ต่อสัปดาห์' },
			{ locate: (p) => p.getByLabel('ความเร็ววิดีโอ'), label: 'ความเร็ววิดีโอ' },
			{ locate: (p) => p.getByLabel('วันเริ่มต้น'), label: 'วันเริ่ม' },
		],
	},
	{
		name: 'my-paths/all-view',
		path: (ctx) => ctx.path('ENG70'),
		viewport: tall,
		scroll: false,
		before: click(text('All')),
		arrows: [
			{ locate: btn('คอร์สในแผน') },
			{ locate: text('ชั่วโมงเรียน/สัปดาห์', false) },
		],
	},
	{
		name: 'my-paths/course-panel',
		path: (ctx) => ctx.path('ENG70'),
		viewport: tall,
		scroll: false,
		before: async (p) => {
			await click(text('All'))(p);
			await click(btn('คอร์สในแผน'))(p);
		},
		// Arrow comes in flat from the empty header so it covers neither the panel text nor เสร็จ.
		arrows: [{ head: '936,50', tail: '780,50', label: 'แสดงรหัสคอร์ส' }],
	},
	{
		name: 'my-paths/study-calendar',
		path: (ctx) => ctx.path('ENG70'),
		viewport: tall,
		scroll: false,
		before: click(btn('ปฏิทินการเรียน')),
		arrows: [
			{ locate: (p) => p.getByPlaceholder('ค้นหาวิชา'), label: 'เลือกวิชาที่เรียน' },
			{ locate: text('วันเรียนปกติ', false), label: 'ชม. วันเรียน' },
		],
	},
	{
		name: 'my-paths/unsaved',
		path: (ctx) => ctx.path('ENG70'),
		scroll: false,
		before: unsavedEdit,
		arrows: [
			{ locate: text('ยังไม่บันทึก'), label: '1' },
			{ locate: btn('บันทึก', true), label: '2' },
		],
		clip: { x: 0, y: 0, width: 1280, height: 260 },
	},

	// ---------- ดูแลน้อง ----------
	{
		name: 'students/list',
		path: '/students',
		scroll: false,
		arrows: [
			{ locate: (p) => p.getByPlaceholder('ค้นหาชื่อเล่น').locator('xpath=../..'), label: 'ค้นหาและกรอง' },
			{ css: 'tbody tr:first-child', label: 'กดดูหน้าน้อง', border: true },
		],
	},
	{
		name: 'students/plan-status',
		path: '/students',
		scroll: false,
		arrows: [
			{ locate: text('ปกติ') },
			{ locate: text('เกินเวลาเรียน') },
		],
		clip: { x: 0, y: 160, width: 1280, height: 320 },
	},
	{
		name: 'students/detail-top',
		path: (ctx) => ctx.student('น้องบี'),
		scroll: false,
		arrows: [
			{ locate: text('ยังไม่ churn', false), label: '1' },
			{ locate: btn('ลิงก์ตั้งรหัสผ่านใหม่'), label: '2' },
			{ locate: (p) => p.getByLabel('เปิด MyPath แบบเต็มจอ'), label: '3' },
		],
	},
	{
		name: 'students/detail-panels',
		path: (ctx) => ctx.student('น้องบี'),
		viewport: tall,
		arrows: [
			{ locate: btn('เพิ่มบันทึก') },
			{ locate: btn('สร้างแผน') },
			{ locate: btn('ตั้งเป็นแผนหลัก') },
		],
	},
	{
		name: 'students/care-note-form',
		path: (ctx) => ctx.student('น้องบี'),
		viewport: { width: 1280, height: 1200 },
		scroll: false,
		before: click(btn('เพิ่มบันทึก')),
		arrows: [
			{ locate: (p) => dialog(p).getByText('ผลการติดต่อ', { exact: true }), label: '1' },
			{ locate: (p) => dialog(p).getByText('Moment', { exact: false }).first(), label: '2' },
			{ locate: (p) => dialog(p).locator('textarea'), label: '3' },
			{ locate: (p) => dialog(p).getByText('ติดตามครั้งถัดไป', { exact: true }), label: '4' },
		],
		clip: dialog,
	},
	{
		name: 'students/care-note-churn',
		path: (ctx) => ctx.student('น้องบี'),
		viewport: { width: 1280, height: 1200 },
		scroll: false,
		before: async (p) => {
			await click(btn('เพิ่มบันทึก'))(p);
			await dialog(p).getByText('Mark Silent Churn').click();
			await p.waitForTimeout(300);
		},
		arrows: [
			{ locate: (p) => dialog(p).getByText('Mark Silent Churn'), label: 'น้องเงียบหาย' },
			{ locate: (p) => dialog(p).getByText(/บันทึกนี้จะมี M7/), label: 'ระบบเติมให้' },
		],
		clip: dialog,
	},
	{
		name: 'students/care-note-list',
		path: (ctx) => ctx.student('น้องบี'),
		viewport: { width: 1280, height: 1200 },
		arrows: [
			{ locate: text('แก้แผน'), label: 'บันทึกอัตโนมัติ' },
			{ locate: text('ติดต่อได้'), label: 'บันทึกของพี่' },
		],
		clip: (p) => p.getByText('บันทึกการดูแล', { exact: true }).locator('xpath=ancestor::section[1]'),
		pad: 40,
	},
	{
		name: 'students/plan-editor',
		path: (ctx) => ctx.plan('น้องเอ', 'แผนหลัก'),
		scroll: false,
		arrows: [
			{ locate: text('MyPath ของ น้องเอ', false), label: 'แผนที่น้องเห็นอยู่' },
			{ locate: btn('เป้าหมาย') },
		],
	},
	{
		name: 'students/new-path-dialog',
		path: (ctx) => ctx.student('น้องบี'),
		viewport: tall,
		scroll: false,
		before: click(btn('สร้างแผน')),
		arrows: [
			{ locate: (p) => dialog(p).getByText('วางแผนใหม่ทีละขั้น'), label: 'ใช้ wizard' },
			{ locate: (p) => dialog(p).getByText('ใช้ MyPath code'), label: 'ใช้ code ของพี่' },
		],
		clip: dialog,
	},
	{
		name: 'students/backup-banner',
		path: (ctx) => ctx.plan('น้องบี', 'สายวิทย์สุขภาพ'),
		scroll: false,
		arrows: [{ locate: text(/แผนนี้ยังไม่ใช่แผนหลัก/, false), label: 'น้องยังไม่เห็น' }],
		clip: { x: 0, y: 0, width: 1280, height: 300 },
	},
	{
		name: 'students/churn-filter',
		path: '/students',
		scroll: false,
		before: click((p) => p.getByLabel('Churn')),
		arrows: [{ locate: (p) => p.getByRole('option', { name: 'เฉพาะน้องที่ churn' }), label: 'ดูน้องที่ churn' }],
		clip: { x: 0, y: 160, width: 1280, height: 420 },
	},
	{
		name: 'students/reset-link',
		path: (ctx) => ctx.student('น้องบี'),
		scroll: false,
		before: click(btn('ลิงก์ตั้งรหัสผ่านใหม่')),
		arrows: [{ locate: (p) => dialog(p).getByRole('button', { name: 'สร้างลิงก์' }), label: 'สร้างลิงก์' }],
		clip: dialog,
	},
	{
		name: 'students/remove-confirm',
		path: (ctx) => ctx.student('น้องบี'),
		scroll: false,
		before: click(btn('ลบน้อง')),
		arrows: [{ locate: (p) => p.getByRole('alertdialog').getByText(/กู้คืนได้ภายหลัง/), label: 'กู้คืนได้' }],
		clip: (p) => p.getByRole('alertdialog'),
	},
	{
		name: 'students/staff-sees',
		path: (ctx) => ctx.student('น้องเอ'),
		scroll: false,
	},

	// ---------- น้องเห็นอะไร (บัญชีน้องเอ) ----------
	{
		name: 'student-view/signup',
		as: 'guest',
		path: '/signup',
		scroll: false,
	},
	{
		name: 'student-view/mypath',
		as: 'student',
		path: '/mypath',
		scroll: false,
		arrows: [
			{ head: '850,48', tail: '790,150' },
			{ head: '975,48', tail: '975,150' },
			{ head: '1084,48', tail: '1140,150' },
			{ locate: text('All') },
			{ locate: btn('ปฏิทินการเรียน') },
		],
	},
	{
		name: 'student-view/change-notice',
		as: 'student',
		path: '/mypath',
		scroll: false,
		arrows: [
			{ locate: text(/ปรับแผนของคุณเมื่อ/, false), label: 'พี่แก้แผนให้' },
			{ locate: (p) => p.getByLabel('ปิดการแจ้งเตือน'), label: 'ปิด' },
		],
		clip: { x: 0, y: 0, width: 1280, height: 420 },
	},
	{
		name: 'student-view/all-view',
		as: 'student',
		path: '/mypath',
		viewport: tall,
		scroll: false,
		before: async (p) => {
			const close = p.getByLabel('ปิดการแจ้งเตือน');
			if (await close.isVisible().catch(() => false)) await p.reload();
			await click(text('All'))(p);
		},
	},
	{
		name: 'student-view/course-sheet',
		as: 'student',
		path: '/mypath',
		before: click(text('A-Level ฟิสิกส์')),
		arrows: [{ locate: (p) => p.getByLabel('ความเร็ววิดีโอ'), label: 'น้องปรับเองได้' }],
	},
	{
		name: 'student-view/versions',
		as: 'student',
		path: '/mypath/versions',
		scroll: false,
		arrows: [
			{ locate: text('บันทึกโดย พี่ Staff', false), label: 'พี่เป็นคนแก้' },
			{ locate: btn('ย้อนกลับไปใช้ version นี้'), label: 'ย้อน version' },
		],
	},
	{
		name: 'student-view/new-path-dialog',
		as: 'student',
		path: '/mypath',
		viewport: tall,
		scroll: false,
		before: click(btn('สร้าง Path ใหม่')),
		arrows: [{ locate: (p) => dialog(p).getByText(/แทนที่แผนเดิม/), label: 'แผนเดิมไม่หาย' }],
		clip: dialog,
	},
];
