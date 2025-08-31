module.exports = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
  resolver: {
    assetExts: ['bin', 'txt', 'jpg', 'png', 'json', 'svg', 'gif', 'webp'],
    sourceExts: ['js', 'jsx', 'json', 'ts', 'tsx', 'cjs'],
  },
  watchFolders: [],
};
