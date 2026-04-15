/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "www.lordroofing.co.uk" },
      { protocol: "https", hostname: "lordroofing.co.uk" },
    ],
  },
};
export default nextConfig;
