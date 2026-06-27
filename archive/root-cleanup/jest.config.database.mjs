/**
 * Database Testing Jest Configuration (ES Module)
 */

export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests/database'],
  testMatch: ['<rootDir>/tests/database/**/*.test.ts'],
  preset: 'ts-jest/presets/default-esm',
  extensionsToTreatAsEsm: ['.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  testTimeout: 60000,
  verbose: true,
  runInBand: true,
  detectOpenHandles: true,
  forceExit: true,
  clearMocks: true,
  resetModules: true,
  collectCoverage: false,
  globals: {
    'ts-jest': {
      useESM: true,
      tsconfig: {
        compilerOptions: {
          module: 'ESNext',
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
  },
  transformIgnorePatterns: [
    'node_modules/(?!(@supabase|supabase-js)/)'
  ]
};