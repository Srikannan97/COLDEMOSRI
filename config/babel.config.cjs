module.exports = {
  presets: [
    ['@babel/preset-env', {
      targets: {
        node: 'current',
      },
      modules: false, // Preserve ES modules
      useBuiltIns: 'usage',
      corejs: 3
    }],
    ['@babel/preset-typescript', {
      allowDeclareFields: true,
      allowNamespaces: true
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
          modules: 'auto' // Let Jest decide module format
        }],
        ['@babel/preset-typescript', {
          allowDeclareFields: true,
          allowNamespaces: true
        }],
        ['@babel/preset-react', {
          runtime: 'automatic',
        }]
      ],
      plugins: [
        '@babel/plugin-transform-class-properties'
      ]
    }
  }
};