import type { SiteConfig } from "@/types/siteConfig";
import { resolvePageToggles } from "../utils/page-toggle-utils";
import { resolveSiteLang } from "../utils/site-config-utils";

const SITE_LANG = resolveSiteLang("zh_CN");

const pages = resolvePageToggles({
	friends: false,
	guestbook: true,
	dynamic: false,
	projects: false,
	gallery: false,
	booknav: true,
	bilibili: false,
	bangumi: false,
	vndb: false,
	mal: false,
	sponsor: true,
});

export const siteConfig: SiteConfig = {
	title: "iT男孩",
	subtitle: "保定90后 · 技术折腾 · 生活思考 · 作品产出",
	site_url: "https://itboy.pw",
	description:
		"iT男孩，一个保定90后的互联网小基地。记录技术折腾、工作反思、作品产出与工具分享，专注 Astro / 前端 / 全栈开发实践，用最少依赖打造最快静态博客。",
	keywords: [
		"itboy",
		"iT男孩",
		"技术博客",
		"Astro",
		"前端开发",
		"全栈",
		"工具分享",
		"技术折腾",
		"静态博客",
	],
	themeColor: {
		hue: 165,
		defaultMode: "system",
	},
	pageWidth: 100,
	card: { border: false, followTheme: false },
	favicon: [{ src: "/favicon/firefly-32.png" }],
	navbar: {
		logo: {
			type: "image",
			value: "assets/images/logo/firefly-light.png",
			valueDark: "assets/images/logo/firefly-dark.png",
			alt: "iT男孩",
		},
		title: "iT男孩",
		widthFull: false,
		menuAlign: "center",
		followTheme: false,
		navbarMode: "dynamic",
	},
	siteStartDate: "2026-07-01",
	timezone: "Asia/Shanghai",
	categoryBar: true,
	categoryStyle: "rectangle",
	tagStyle: "pill",
	foldArticle: true,
	postListLayout: {
		defaultMode: "list",
		mobileDefaultMode: "grid",
		coverPosition: "right",
		descriptionLines: 2,
		showStatsIcons: true,
		tagsPosition: "bottom",
		tagsBottomStyle: "chip",
		meta: { showPublished: true, showCategory: true, showTags: true, tagCount: 3, showWords: false, showReadingTime: false },
		stats: { showPublished: true, showWords: true, showReadingTime: true },
		grid: { masonry: false, columnWidth: 320, coverFullWidth: false },
	},
	pagination: { postsPerPage: 10 },
	post: {
		rehypeCallouts: { theme: "github", enablePythonMarkdownAdmonitions: false },
		showLastModified: true,
		outdatedThreshold: 30,
		share: true,
		postNavigation: true,
		relatedPosts: true,
		randomPosts: true,
		generateOgImages: true,
		immersiveReading: { enable: true, defaultOn: false, tocEnabled: true, tocPosition: "left" },
	},
	imageOptimization: {
		formats: "webp",
		quality: 85,
		noReferrerDomains: ["*.hdslb.com", "*.bilibili.com"],
	},
	feed: { contentMode: "full" },
	lang: SITE_LANG,
	pages,
};
