module.exports = ({ config }) => ({
  ...config,
  expo: {
    name: "Artivox",
    slug: "admin3d",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/artivox/artivox-square-logo.png",
    scheme: "artivoxops",
    userInterfaceStyle: "dark",
    newArchEnabled: true,
    ios: {
      supportsTablet: true,
      bundleIdentifier: "shop.artivox.admin3d",
    },
    android: {
      package: "shop.artivox.admin3d",
      adaptiveIcon: {
        backgroundColor: "#08080A",
        foregroundImage: "./assets/artivox/artivox-square-logo.png",
        backgroundImage: "./assets/artivox/artivox-square-logo.png",
        monochromeImage: "./assets/artivox/artivox-square-logo.png",
      },
    },
    web: {
      favicon: "./assets/artivox/artivox-square-logo.png",
      bundler: "metro",
    },
    plugins: ["expo-router"],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      // Fallback surfaced at runtime (see src/config/env.js) so a misconfigured
      // production build fails loudly instead of silently hitting localhost.
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || null,
      socketUrl: process.env.EXPO_PUBLIC_SOCKET_URL || null,
      eas: {
        projectId: "9de2a181-14da-47c7-9767-6f35656f9aa2",
      },
    },
  },
});
