/**
 * 计划页「纵」线统一长度：反水桶效应（站主 2026-12-24 定义）
 *
 * - 按当前所有计划里最长的一条纵线作为统一长度；
 * - 新计划加入时：比当前标准高 → 以新计划为新标准；否则统一长度保持原样。
 *
 * 统一长度只由「计划本身的高度」决定，不随更矮的新计划变短；
 * 页面脚本负责量出各条计划的自然高度，再用这里的纯函数算统一值。
 */

/**
 * 把一个或一批新计划的高度并入当前标准。
 * 只升不降：新计划更矮时返回当前标准。
 * @param {number[]} heights 新增计划的自然高度（px）
 * @param {number} [current=0] 当前统一长度
 * @returns {number}
 */
export function resolveRailHeight(heights, current = 0) {
  let standard = Number.isFinite(current) && current > 0 ? current : 0;
  for (const raw of heights) {
    const height = Number(raw);
    if (Number.isFinite(height) && height > standard) standard = height;
  }
  return standard;
}
