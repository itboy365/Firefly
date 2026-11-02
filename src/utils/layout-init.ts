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

	// 动态必应壁纸加载：客户端执行，确保 document 可用
	function loadBingWallpaper() {
		const FALLBACK_URL = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=3840&h=2160&rs=1&c=4";
		const MOBILE_FALLBACK = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=1080&h=1920&rs=1&c=4";
		const API_URL = "https://api.quanxin365.cn/v2/bing";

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
			const fallback = isDesktop ? FALLBACK_URL : MOBILE_FALLBACK;
			console.log("[壁纸] 开始加载，API:", API_URL, "设备:", isDesktop ? "desktop" : "mobile");
			fetch(API_URL, { signal: AbortSignal.timeout(4000) })
				.then(function (r) { return r.json(); })
				.then(function (data) {
					console.log("[壁纸] API 响应:", JSON.stringify(data).substring(0, 200));
					// API 返回格式：{code:200, data:{cover:"...", cover_4k:"..."}}
					var innerData = data.data || data;
					var url = innerData.cover_4k || innerData.cover || fallback;
					console.log("[壁纸] 加载成功:", url);
					setBannerBg(url);
				})
				.catch(function (err) {
					console.warn("[壁纸] 加载失败，回退兜底图:", err);
					setBannerBg(fallback);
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
