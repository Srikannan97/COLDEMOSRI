module.exports = {
  presets: [
    ['@babel/preset-env', {
      targets: {
        node: 'current',
      },
      modules: 'auto', // Let Babel decide based on environment
      useBuiltIns: 'usage',
      corejs: 3
    }],
    ['@babel/preset-typescript', {
      allowDeclareFields: true,
    }],
    ['@babel/preset-react', {
      runtime: 'automatic',
    }],
  ],
  plugins: [
    '@babel/plugin-transform-class-properties'
  ],
  env: {
    test: {
      presets: [
        ['@babel/preset-env', {
          targets: {
            node: 'current',
          },
          modules: 'commonjs' // Force CommonJS for Jest
        }],
        ['@babel/preset-typescript', {
          allowDeclareFields: true,
          isTSX: true,
          allExtensions: true,
        }],
      ],
      plugins: [
        './tests/babel-import-meta-plugin.cjs',
      ]
    }
  }
};