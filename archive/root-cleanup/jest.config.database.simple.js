/**
 * Simple Jest Configuration for Database Testing
 */

module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/database'],
  testMatch: ['<rootDir>/tests/database/**/*.test.ts'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest'
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testTimeout: 60000,
  verbose: true,
  runInBand: true,
  detectOpenHandles: true,
  forceExit: true,
  clearMocks: true,
  resetModules: true,
  collectCoverage: false,
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|supabase-js)/)'
  ],
  globals: {
    'ts-jest': {
      tsconfig: {
        compilerOptions: {
          module: 'commonjs',
          target: 'es2020',
          lib: ['es2020'],
          allowJs: true,
          skipLibCheck: true,
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          strict: true,
          forceConsistentCasingInFileNames: true,
          moduleResolution: 'node',
          resolveJsonModule: true,
          isolatedModules: true,
          noEmit: true
        }
      }
    }
  }
};