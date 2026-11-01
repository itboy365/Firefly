import type { CommentConfig } from "../types/commentConfig";

export const commentConfig: CommentConfig = {
	// 当前未启用；如需启用 Giscus（基于 GitHub Discussions），请改为 type: "giscus"
	// 并填写下方 repoId / categoryId（在 giscus.app 获取）
	type: "none",

	twikoo: {
		envId: "https://twikoo.vercel.app",
		lang: "zh-CN",
		visitorCount: true,
		jsUrl: "https://cdn.jsdelivr.net/npm/twikoo@1.7.14/dist/twikoo.min.js",
		cssUrl: "/assets/css/twikoo-custom.css",
	},

	waline: {
		serverURL: "https://waline.vercel.app",
		lang: "zh-CN",
		emoji: [
			"https://unpkg.com/@waline/emojis@1.4.0/weibo",
			"https://unpkg.com/@waline/emojis@1.4.0/bilibili",
			"https://unpkg.com/@waline/emojis@1.4.0/bmoji",
		],
		login: "enable",
		visitorCount: true,
	},

	artalk: {
		server: "https://artalk.example.com/",
		locale: "zh-CN",
		visitorCount: true,
	},

	// Giscus 配置（推荐：基于 GitHub Discussions，零后端依赖）
	giscus: {
		repo: "itboy365/blog-quanxin365",
		repoId: "",
		category: "General",
		categoryId: "",
		mapping: "title",
		strict: "0",
		reactionsEnabled: "1",
		emitMetadata: "1",
		inputPosition: "top",
		lang: "zh-CN",
		loading: "lazy",
	},

	disqus: {
		shortname: "itboy365",
	},
};
