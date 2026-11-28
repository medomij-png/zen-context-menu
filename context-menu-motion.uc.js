// ==UserScript==
// @name           Context Menu Motion (Test)
// @description    Adds an experimental entrance animation to the page context menu.
// @include        main
// ==/UserScript==

(() => {
  "use strict";

  // This first test targets the regular right-click menu on webpage content.
  const MENU_ID = "contentAreaContextMenu";
  const installedFlag = "__zenContextMenuMotionInstalled";

  if (window[installedFlag]) return;
  window[installedFlag] = true;

  let currentAnimation = null;

  function isTargetMenu(event) {
    return event.target?.id === MENU_ID;
  }

  function clearMenuStyles(menu) {
    menu.style.removeProperty("opacity");
    menu.style.removeProperty("transform");
    menu.style.removeProperty("transform-origin");
  }

  document.addEventListener("popupshowing", (event) => {
    if (!isTargetMenu(event)) return;

    const menu = event.target;
    currentAnimation?.cancel();
    currentAnimation = null;

    // Set the starting state before the native popup is painted.
    menu.style.opacity = "0";
    menu.style.transform = "translateY(8px) scale(0.97)";
    menu.style.transformOrigin = "top left";
  }, true);

  document.addEventListener("popupshown", (event) => {
    if (!isTargetMenu(event)) return;

    const menu = event.target;

    try {
      currentAnimation = menu.animate(
        [
          {
            opacity: 0,
            transform: "translateY(8px) scale(0.97)"
          },
          {
            opacity: 1,
            transform: "translateY(0) scale(1)"
          }
        ],
        {
          duration: 180,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "both"
        }
      );

      currentAnimation.onfinish = () => {
        clearMenuStyles(menu);
        currentAnimation = null;
      };
    } catch (error) {
      console.error("[Context Menu Motion] Animation failed:", error);
      clearMenuStyles(menu);
      currentAnimation = null;
    }
  }, true);

  document.addEventListener("popuphidden", (event) => {
    if (!isTargetMenu(event)) return;

    currentAnimation?.cancel();
    currentAnimation = null;
    clearMenuStyles(event.target);
  }, true);

  console.info("[Context Menu Motion] Script loaded. Waiting for page context menu.");
})();
