import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ["@palmpay/ui"],
  serverExternalPackages: ["typescript"],
};

export default withMDX(config);
