/**
 * Babel plugin to transform import.meta.env → process.env for Jest.
 * import.meta is ESM-only syntax; Jest runs in CommonJS mode.
 * This replaces `import.meta` with `({ env: process.env })` so that
 * `import.meta.env.VITE_X` becomes `process.env.VITE_X`.
 */
module.exports = function importMetaEnvPlugin() {
  return {
    visitor: {
      MetaProperty(path) {
        if (path.node.meta.name === 'import' && path.node.property.name === 'meta') {
          path.replaceWithSourceString('({ env: process.env })');
        }
      }
    }
  };
};
