// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://mypath-docs.apirak.com',
	integrations: [
		starlight({
			title: 'คู่มือพี่ MyPath',
			logo: { src: './src/assets/logo.svg', alt: 'MyPath' },
			favicon: '/icon/icon.svg',
			defaultLocale: 'root',
			locales: { root: { label: 'ไทย', lang: 'th' } },
			head: [
				{ tag: 'link', attrs: { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icon/favicon-32.png' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/icon/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
				{ tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true } },
				{
					tag: 'link',
					attrs: {
						rel: 'stylesheet',
						href: 'https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap',
					},
				},
			],
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				{ label: 'หน้าหลัก', slug: 'index' },
				{ label: 'มีอะไรใหม่', slug: 'release-notes' },
				{
					label: 'เริ่มที่นี่',
					items: [
						{ label: 'เริ่มใช้ใน 10 นาที', slug: 'start/quick-start' },
						{ label: 'Path, แผน, MyPath คืออะไร', slug: 'start/concepts' },
						{ label: 'เข้าสู่ระบบและหน้าจอหลัก', slug: 'start/login' },
					],
				},
				{
					label: 'สร้าง Path ของพี่',
					items: [
						{ label: 'สร้าง Path ใหม่', slug: 'my-paths/create' },
						{ label: 'ปรับแผนในปฏิทิน', slug: 'my-paths/edit-plan' },
						{ label: 'ส่ง code ให้น้อง', slug: 'my-paths/share-code' },
					],
				},
				{
					label: 'ดูแลน้อง',
					items: [
						{ label: 'หาน้องที่ต้องดูแล', slug: 'students/find' },
						{ label: 'อ่านหน้าน้องใน 1 นาที', slug: 'students/detail' },
						{ label: 'จดบันทึกการดูแล', slug: 'students/care-notes' },
						{ label: 'ปรับแผนให้น้อง', slug: 'students/edit-plan' },
						{ label: 'ทำแผนสำรองให้น้อง', slug: 'students/backup-path' },
						{ label: 'น้องเงียบหาย / churn', slug: 'students/churn' },
						{ label: 'น้องเข้าระบบไม่ได้', slug: 'students/account-help' },
					],
				},
				{
					label: 'น้องเห็นอะไร',
					items: [
						{ label: 'ภาพรวมมุมน้อง', slug: 'student-view/overview' },
						{ label: 'น้องสมัครและสร้างแผนแรก', slug: 'student-view/first-plan' },
						{ label: 'หน้า MyPath ของน้อง', slug: 'student-view/mypath' },
						{ label: 'น้องใส่ code ของพี่', slug: 'student-view/use-code' },
					],
				},
				{
					label: 'ช่วยเหลือ',
					items: [
						{ label: 'คำถามที่น้องถามบ่อย', slug: 'help/student-faq' },
						{ label: 'คำถามของพี่', slug: 'help/staff-faq' },
						{ label: 'คำศัพท์', slug: 'help/glossary' },
					],
				},
			],
		}),
	],
});
