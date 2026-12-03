// DS_ENTRY selects which entry of the design system the whole app uses:
// - "ssr" (default): `@bcgov/design-system-react-components/ssr` plus `style.css`
// - "default": the original entry, which injects its CSS from JavaScript
const entry = process.env.DS_ENTRY === "default" ? "default" : "ssr";
const pkg = "@bcgov/design-system-react-components";

/** @type {import("next").NextConfig} */
export default {
  distDir: `.next-${entry}`,
  env: { NEXT_PUBLIC_DS_ENTRY: entry },
  turbopack: {
    resolveAlias: {
      "@ds": entry === "ssr" ? `${pkg}/ssr` : pkg,
      "@ds-styles": entry === "ssr" ? `${pkg}/style.css` : "./app/empty.css",
    },
  },
};
