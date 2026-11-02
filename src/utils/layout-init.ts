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
		const DUJIN_URL = "https://api.dujin.org/bing/1920.php";
		const FALLBACK_URL = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=3840&h=2160&rs=1&c=4";
		const MOBILE_FALLBACK_URL = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=1080&h=1920&rs=1&c=4";

		function setBannerBg(url: string) {
			const container = document.getElementById("banner-images-container");
			if (!container || !url) return;
			container.innerHTML = "";
			container.style.backgroundImage = "url('" + url + "')";
			container.style.backgroundSize = "cover";
			container.style.backgroundPosition = "center";
		}

		function applyWallpaper() {
			const isDesktop = window.innerWidth >= 1024;
			const desktopFallback = FALLBACK_URL;
			const mobileFallback = MOBILE_FALLBACK_URL;
			console.log("[壁纸] 开始加载，API:", API_URL, "设备:", isDesktop ? "desktop" : "mobile");

			// 第一层：自建 API
			fetch(API_URL, { signal: AbortSignal.timeout(4000) })
				.then(function (r) { return r.json(); })
				.then(function (data) {
					var innerData = data.data || data;
					var url = innerData.cover_4k || innerData.cover || innerData.url || "";
					console.log("[壁纸] 自建API成功:", url);
					if (url) {
						setBannerBg(isDesktop ? url : (innerData.cover_mobile || url));
						return;
					}
					throw new Error("no url in response");
				})
				.catch(function () {
					// 第二层：第三方重定向接口
					console.warn("[壁纸] 自建API失败，尝试dujin.org...");
					return fetch(DUJIN_URL, { signal: AbortSignal.timeout(3000) })
						.then(function (r) { return r.url || r.text(); })
						.then(function (redirectUrl: string) {
							// dujin.org 返回的是重定向URL或纯图片链接
							var imgSrc = typeof redirectUrl === "string" && redirectUrl.startsWith("http")
								? redirectUrl
								: desktopFallback;
							console.log("[壁纸] dujin.org成功:", imgSrc);
							setBannerBg(isDesktop ? imgSrc : imgSrc);
						})
						.catch(function () {
							// 第三层：静态兜底图
							console.warn("[壁纸] 所有API失败，使用静态兜底图");
							setBannerBg(isDesktop ? desktopFallback : mobileFallback);
						});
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
