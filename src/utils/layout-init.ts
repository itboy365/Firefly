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

		// 绝对兜底必应图（当所有API失败或返回空时使用）
		const ABSOLUTE_FALLBACK_DESKTOP = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=3840&h=2160&rs=1&c=4";
		const ABSOLUTE_FALLBACK_MOBILE = "https://www.bing.com/th?id=OHR.LofotenIslands_ZH-CN1196401717_UHD.jpg&rf=LaDigue_UHD.jpg&pid=hp&w=1080&h=1920&rs=1&c=4";

		function setBannerBg(url: string) {
			const container = document.getElementById("banner-images-container");
			if (!container) return;
			container.innerHTML = "";
			container.style.backgroundImage = "url('" + url + "')";
			container.style.backgroundSize = "cover";
			container.style.backgroundPosition = "center";
		}

		function applyWallpaper() {
			const isDesktop = window.innerWidth >= 1024;
			const desktopFallback = isDesktop ? ABSOLUTE_FALLBACK_DESKTOP : ABSOLUTE_FALLBACK_MOBILE;
			console.log("[壁纸] 开始加载，API:", API_URL, "设备:", isDesktop ? "desktop" : "mobile");

			// 第一层：自建 API（添加 mode: "cors" 防止跨域拦截）
			fetch(API_URL, { signal: AbortSignal.timeout(4000), mode: "cors" })
				.then(function (r) { return r.json(); })
				.then(function (data) {
					// 严格校验：data 必须存在且有有效图片链接
					if (!data || !data.data) {
						console.warn("[壁纸] API 返回数据为空，使用兜底图");
						setBannerBg(desktopFallback);
						return;
					}
					var innerData = data.data;
					// 支持多种字段名：cover_4k / cover / url
					var url = innerData.cover_4k || innerData.cover || innerData.url || "";
					if (!url || typeof url !== "string" || !url.startsWith("http")) {
						console.warn("[壁纸] API 返回无效URL:", url, "使用兜底图");
						setBannerBg(desktopFallback);
						return;
					}
					console.log("[壁纸] 自建API成功:", url);
					// 移动端优先使用 cover_mobile，否则复用桌面图
					var finalUrl = isDesktop ? url : (innerData.cover_mobile || url);
					setBannerBg(finalUrl);
				})
				.catch(function (err) {
					console.warn("[壁纸] 自建API失败:", err);
					// 第二层：第三方重定向接口
					return fetch(DUJIN_URL, { signal: AbortSignal.timeout(3000) })
						.then(function (r) { return r.text(); })
						.then(function (text) {
							// dujin.org 返回纯图片URL或JSON，尝试解析
							var imgSrc = "";
							if (text && text.startsWith("http")) {
								imgSrc = text.trim();
							} else {
								try {
									var parsed = JSON.parse(text);
									imgSrc = parsed.url || parsed.image || "";
								} catch {}
							}
							if (!imgSrc || !imgSrc.startsWith("http")) {
								throw new Error("dujin returned empty");
							}
							console.log("[壁纸] dujin.org成功:", imgSrc);
							setBannerBg(imgSrc);
						})
						.catch(function () {
							// 第三层：绝对兜底静态图
							console.warn("[壁纸] 所有API失败，使用绝对兜底图");
							setBannerBg(desktopFallback);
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
