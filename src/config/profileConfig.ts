import type { ProfileConfig } from "../types/profileConfig";

export const profileConfig: ProfileConfig = {
	avatar: "assets/images/avatar.avif",
	name: "iT男孩",
	bio: "一个保定90后，爱好瞎折腾。",
	links: [
		{ name: "Email", icon: "fa7-solid:envelope", url: "mailto:me@jiaquan.top", showName: false },
		{ name: "RSS", icon: "fa7-solid:rss", url: "/rss/", showName: false },
		{ name: "Atom", icon: "fa7-solid:atom", url: "/atom/", showName: false },
	],
};
