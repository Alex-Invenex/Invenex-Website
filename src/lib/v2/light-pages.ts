/*
 * Pages already on the white redesign. The bar nav uses its light look on these
 * and the dark-page look (v2-bridge.css) everywhere else. Add a page's path
 * prefix here when its redesign lands; delete this file and the bridge once
 * every page is done.
 */
const LIGHT = ['/portfolio', '/about', '/services', '/products', '/pricing', '/blueprint', '/contact', '/build-your-project', '/careers', '/privacy', '/terms', '/profile']

export function isLightPage(pathname: string): boolean {
  return pathname === '/' || LIGHT.some((p) => pathname === p || pathname.startsWith(p + '/'))
}
