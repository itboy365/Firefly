import type { BooknavGroup, BooknavPageConfig } from "../types/booknavConfig";

// 书签导航页面配置
export const booknavPageConfig: BooknavPageConfig = {
	// 页面标题，如果留空则使用 i18n 中的翻译
	title: "",

	// 页面描述文本，如果留空则使用 i18n 中的翻译
	description: "",

	// favicon 自动获取配置
	favicon: {
		// 书签未填写 icon 时，是否自动获取目标站点的 favicon 图标
		enabled: true,

		// favicon 接口地址，{domain} 为占位符，会被替换成目标站点域名
		api: "https://favicon.im/{domain}",
	},
};

// 书签导航配置
export const booknavConfig: BooknavGroup[] = [
	{
		id: "recommend",
		name: "常用推荐",
		desc: "常用站点快捷入口",
		weight: 100,
		items: [
			{
				title: "便民导航",
				url: "https://henlihai.cn",
				desc: "便民导航",
				icon: "https://favicon.im/henlihai.cn",
				weight: 10,
			},
			{
				title: "60s 聚合看板",
				url: "https://60s.itboy.top",
				desc: "60秒读懂世界",
				icon: "https://favicon.im/60s.itboy.top",
				weight: 9,
			},
			{
				title: "全网聚合资讯",
				url: "https://www.itboy.top",
				desc: "全网聚合资讯",
				icon: "https://favicon.im/itboy.top",
				weight: 8,
			},
		],
	},
	{
		id: "ai",
		name: "AI 大模型",
		desc: "主流 AI 对话平台",
		weight: 95,
		items: [
			{
				title: "ChatGPT",
				url: "https://chatgpt.com",
				desc: "OpenAI ChatGPT",
				icon: "https://favicon.im/chatgpt.com",
				weight: 10,
			},
			{
				title: "Claude",
				url: "https://claude.ai",
				desc: "Anthropic Claude",
				icon: "https://favicon.im/claude.ai",
				weight: 9,
			},
			{
				title: "Gemini",
				url: "https://gemini.google.com",
				desc: "Google Gemini",
				icon: "https://favicon.im/gemini.google.com",
				weight: 8,
			},
			{
				title: "Grok",
				url: "https://grok.com",
				desc: "xAI Grok",
				icon: "https://favicon.im/grok.com",
				weight: 7,
			},
			{
				title: "DeepSeek",
				url: "https://chat.deepseek.com",
				desc: "深度求索 AI 助手",
				icon: "https://favicon.im/deepseek.com",
				weight: 6,
			},
			{
				title: "Kimi",
				url: "https://kimi.moonshot.cn",
				desc: "月之暗面 Kimi 助手",
				icon: "https://favicon.im/moonshot.cn",
				weight: 5,
			},
			{
				title: "腾讯元宝",
				url: "https://yuanbao.tencent.com",
				desc: "腾讯 AI 助手",
				icon: "https://favicon.im/tencent.com",
				weight: 4,
			},
			{
				title: "豆包",
				url: "https://www.doubao.com",
				desc: "字节跳动豆包 AI",
				icon: "https://favicon.im/doubao.com",
				weight: 3,
			},
			{
				title: "通义千问",
				url: "https://tongyi.aliyun.com",
				desc: "阿里通义千问",
				icon: "https://favicon.im/aliyun.com",
				weight: 2,
			},
			{
				title: "文心一言",
				url: "https://yiyan.baidu.com",
				desc: "百度文心大模型",
				icon: "https://favicon.im/baidu.com",
				weight: 1,
			},
		],
	},
	{
		id: "search",
		name: "常用搜索",
		desc: "国内外常用搜索引擎",
		weight: 90,
		items: [
			{
				title: "百度",
				url: "https://www.baidu.com",
				desc: "国内最大中文搜索引擎",
				icon: "https://favicon.im/baidu.com",
				weight: 10,
			},
			{
				title: "必应",
				url: "https://cn.bing.com",
				desc: "微软搜索引擎",
				icon: "https://favicon.im/bing.com",
				weight: 9,
			},
			{
				title: "360 搜索",
				url: "https://www.so.com",
				desc: "360 安全搜索引擎",
				icon: "https://favicon.im/so.com",
				weight: 8,
			},
			{
				title: "搜狗",
				url: "https://www.sogou.com",
				desc: "搜狗中英混合搜索",
				icon: "https://favicon.im/sogou.com",
				weight: 7,
			},
			{
				title: "Google",
				url: "https://www.google.com",
				desc: "全球最大搜索引擎",
				icon: "https://favicon.im/google.com",
				weight: 6,
			},
			{
				title: "DuckDuckGo",
				url: "https://duckduckgo.com",
				desc: "隐私保护搜索引擎",
				icon: "https://favicon.im/duckduckgo.com",
				weight: 5,
			},
			{
				title: "夸克",
				url: "https://quark.sm.cn",
				desc: "夸克智能搜索",
				icon: "https://favicon.im/quark.cn",
				weight: 4,
			},
			{
				title: "秘塔 AI 搜索",
				url: "https://metaso.cn",
				desc: "秘塔 AI 搜索",
				icon: "https://favicon.im/metaso.cn",
				weight: 3,
			},
		],
	},
];
