import {
	registerContentOverflowListeners,
	scheduleContentOverflowEnhancements,
} from "@/utils/content-overflow-utils";
import {
	initializeFloatingPanels,
	setClickOutsideToClose,
} from "@/utils/floating-panel-utils";
import {
	initFullscreenWallpaper,
	syncFullscreenStateAfterInit,
} from "@/utils/fullscreen-wallpaper-utils";
import {
	refreshSidebarStickyState,
	updateMainGridCols,
	updateSidebarComponentsVisibility,
} from "@/utils/grid-layout-utils";
import { initIconLoader } from "@/utils/icon-loader";
import { initImageLoadFadeIn } from "@/utils/lqip-utils";
import { initScroll } from "@/utils/scroll-utils";
import { initThemeListener, initWallpaperMode } from "@/utils/setting-utils";
import { setupSwupTransitions } from "@/utils/swup-transitions";
import { initTouchCodeCopyReveal } from "@/utils/touch-copy-utils";

/** 布局初始化编排（从 Layout.astro 迁出） */
export function initLayout(): void {
	// 防止 Swup 切页重跑模块化脚本时重复注册监听器/钩子（一次性注册；
	// 切页后的页面状态刷新由下方 swup 钩子与一次性注册的 document 监听器负责）
	if (window.__fireflyLayoutInit) return;
	window.__fireflyLayoutInit = true;

	initializeFloatingPanels();

	setClickOutsideToClose("display-setting", [
		"display-setting",
		"display-settings-switch",
	]);
	// nav-menu-panel 现为全屏抽屉（inset-0），点击外部永不触发且由遮罩点击关闭，
	// 不再注册 click-outside（见 NavMenuPanel.astro 的 document 委托）。
	setClickOutsideToClose("search-panel", [
		"search-panel",
		"search-bar",
		"search-switch",
	]);
	setClickOutsideToClose("wallpaper-mode-panel", [
		"wallpaper-mode-panel",
		"wallpaper-mode-switch",
	]);
	setClickOutsideToClose("theme-mode-panel", [
		"theme-mode-panel",
		"scheme-switch",
	]);

	setupSwupTransitions();
	initFullscreenWallpaper();
	registerContentOverflowListeners();
	// 滚动路径不再读取布局；先在初始化时填充侧边栏 top 容器可见性缓存
	refreshSidebarStickyState();
	initScroll();
	initTouchCodeCopyReveal();

	// 页面加载完成后初始化banner和内容溢出容器
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", () => {
			scheduleContentOverflowEnhancements();
		});
	} else {
		scheduleContentOverflowEnhancements();
	}

	// Initialize wallpaper mode
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", () => {
			updateMainGridCols();
			updateSidebarComponentsVisibility();
			initWallpaperMode();
			initThemeListener();
			initIconLoader();
			syncFullscreenStateAfterInit();
		});
	} else {
		updateMainGridCols();
		updateSidebarComponentsVisibility();
		initWallpaperMode();
		initThemeListener();
		initIconLoader();
		syncFullscreenStateAfterInit();
	}

	initImageLoadFadeIn();
	// 切页换入后延到下一帧再重扫 LQIP fade-in，避免 astro:page-load 在同帧叠加
	// 一堆游标/事件重扫阻塞换入首帧（swup:contentReplaced 已 rAF，一并延后）
	document.addEventListener("astro:page-load", () => {
		requestAnimationFrame(initImageLoadFadeIn);
	});
	document.addEventListener("swup:contentReplaced", () => {
		requestAnimationFrame(initImageLoadFadeIn);
	});

	// 动态必应壁纸加载：客户端执行，确保 document 可用（三层兜底策略）
	function loadBingWallpaper() {
		const API_URL = "https://api.quanxin365.cn/v2/bing";
		const FALLBACK_URL = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=3840&h=2160&rs=1&c=4";
		const MOBILE_FALLBACK_URL = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=1080&h=1920&rs=1&c=4";

		// 移动端固定背景图（2026-11-02 必应日图：北极熊）
		const MOBILE_FIXED_URL = "https://www.bing.com/th?id=OHR.HudsonBear_ZH-CN6630706907_1920x1080.jpg&rf=LaDigue_1920x1080.jpg&pid=hp";

		function setBannerBg(url: string) {
			// 方案1：直接设目标容器（用 setProperty + 'important' 压制 main.css 的同名 !important 规则）
			const container = document.getElementById("banner-images-container");
			if (container) {
				container.innerHTML = "";
				container.style.setProperty("background-image", "url('" + url + "')", "important");
				container.style.setProperty("background-size", "cover", "important");
				container.style.setProperty("background-position", "center", "important");
				container.style.setProperty("background-repeat", "no-repeat", "important");
				container.style.setProperty("background-attachment", "fixed", "important");
			}
			// 方案2：强制应用到最顶层 html/body，确保万无一失
			if (document.documentElement) {
				document.documentElement.style.setProperty("background-image", "url('" + url + "')", "important");
				document.documentElement.style.setProperty("background-size", "cover", "important");
				document.documentElement.style.setProperty("background-position", "center", "important");
				document.documentElement.style.setProperty("background-attachment", "fixed", "important");
			}
			if (document.body) {
				document.body.style.setProperty("background-image", "url('" + url + "')", "important");
				document.body.style.setProperty("background-size", "cover", "important");
				document.body.style.setProperty("background-position", "center", "important");
				document.body.style.setProperty("background-attachment", "fixed", "important");
			}
		}

		function applyWallpaper() {
			const isDesktop = window.innerWidth >= 1024;
			console.log("[壁纸] 开始加载，设备:", isDesktop ? "desktop" : "mobile");

			// 移动端：直接使用固定图片，彻底放弃动态fetch
			if (!isDesktop) {
				console.log("[壁纸] 移动端使用固定背景:", MOBILE_FIXED_URL);
				setBannerBg(MOBILE_FIXED_URL);
				return;
			}

			// 桌面端：继续使用三层兜底 fetch 逻辑
			console.log("[壁纸] 桌面端请求API:", API_URL);
			fetch(API_URL, { signal: AbortSignal.timeout(4000), mode: "cors" })
				.then(function (r) { return r.json(); })
				.then(function (data) {
					if (!data || !data.data) {
						console.warn("[壁纸] API返回空，使用兜底图");
						setBannerBg(FALLBACK_URL);
						return;
					}
					var innerData = data.data;
					var url = innerData.cover_4k || innerData.cover || innerData.url || "";
					if (!url || typeof url !== "string" || !url.startsWith("http")) {
						console.warn("[壁纸] API返回无效URL，使用兜底图");
						setBannerBg(FALLBACK_URL);
						return;
					}
					console.log("[壁纸] 桌面端成功:", url);
					setBannerBg(url);
				})
				.catch(function (err) {
					console.warn("[壁纸] API失败:", err);
					setBannerBg(FALLBACK_URL);
				});
		}

		applyWallpaper();
		window.addEventListener("resize", function () {
			clearTimeout((window as any).__bingResizeTimer);
			(window as any).__bingResizeTimer = setTimeout(applyWallpaper, 200);
		});
	}

	// 页面加载完成后执行壁纸加载
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", loadBingWallpaper);
	} else {
		loadBingWallpaper();
	}
}
