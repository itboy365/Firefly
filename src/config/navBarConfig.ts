import type { NavBarConfig, NavBarLink, NavBarSearchConfig, NavBarSearchMethod } from "../types/navBarConfig";

const getDynamicNavBarConfig = (): NavBarConfig => {
	const links: NavBarLink[] = [];

	links.push(LinkPresets.Home);

	links.push({
		name: "文章",
		url: "#",
		icon: "material-symbols:article",
		children: [
			LinkPresets.Archive,
			LinkPresets.Categories,
			LinkPresets.Tags,
			LinkPresets.Series,
		],
	});

	links.push({
		name: "社交",
		url: "#",
		icon: "material-symbols:group",
		children: [LinkPresets.Guestbook],
	});

	links.push({
		name: "导航",
		url: "#",
		icon: "material-symbols:bookmarks",
		children: [LinkPresets.Booknav],
	});

	links.push({
		name: "关于",
		url: "#",
		icon: "material-symbols:info",
		children: [LinkPresets.Sponsor, LinkPresets.About],
	});

	return { links } as NavBarConfig;
};

export const navBarSearchConfig: NavBarSearchConfig = {
	method: NavBarSearchMethod.PageFind,
};

export const LinkPresets: Record<string, NavBarLink> = {
	Home: { name: "主页", url: "/", icon: "material-symbols:home" },
	Archive: { name: "归档", url: "/archive/", icon: "material-symbols:archive" },
	Categories: { name: "分类", url: "/categories/", icon: "material-symbols:folder-open-rounded" },
	Tags: { name: "标签", url: "/tags/", icon: "material-symbols:tag-rounded" },
	Series: { name: "系列", url: "/series/", icon: "material-symbols:layers" },
	Guestbook: { name: "留言", url: "/guestbook/", icon: "material-symbols:chat", pageKey: "guestbook" },
	Booknav: { name: "书签导航", url: "/booknav/", icon: "material-symbols:bookmarks", pageKey: "booknav" },
	Sponsor: { name: "打赏", url: "/sponsor/", icon: "material-symbols:favorite", pageKey: "sponsor" },
	About: { name: "关于我", url: "/about/", icon: "material-symbols:person" },
};

export const navBarConfig: NavBarConfig = getDynamicNavBarConfig();
