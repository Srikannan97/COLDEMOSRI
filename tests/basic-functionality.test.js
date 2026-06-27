/**
 * Basic functionality test to verify Jest setup is working
 */

describe('Basic Jest Setup', () => {
  it('should run basic tests', () => {
    expect(1 + 1).toBe(2);
  });

  it('should handle async operations', async () => {
    const result = await Promise.resolve('test');
    expect(result).toBe('test');
  });

  it('should handle object equality', () => {
    const obj = { name: 'test', value: 123 };
    expect(obj).toEqual({ name: 'test', value: 123 });
  });

  it('should validate arrays', () => {
    const arr = [1, 2, 3];
    expect(arr).toHaveLength(3);
    expect(arr).toContain(2);
  });
});

describe('Environment Variables', () => {
  it('should have test environment set', () => {
    expect(process.env.NODE_ENV).toBe('test');
  });

  it('should have timezone set to UTC', () => {
    expect(process.env.TZ).toBe('UTC');
  });
});

describe('Global Test Utilities', () => {
  it('should have global testUtils available', () => {
    expect(global.testUtils).toBeDefined();
    expect(typeof global.testUtils.wait).toBe('function');
    expect(typeof global.testUtils.randomString).toBe('function');
  });

  it('should generate random strings', () => {
    const str1 = global.testUtils.randomString(10);
    const str2 = global.testUtils.randomString(10);
    
    expect(str1).toHaveLength(10);
    expect(str2).toHaveLength(10);
    expect(str1).not.toBe(str2);
  });

  it('should wait for specified time', async () => {
    const start = Date.now();
    await global.testUtils.wait(100);
    const end = Date.now();
    
    expect(end - start).toBeGreaterThanOrEqual(90);
  });
});

describe('Custom Matchers', () => {
  it('should validate UUIDs', () => {
    const validUuid = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
    const invalidUuid = 'not-a-uuid';
    
    expect(validUuid).toBeValidUUID();
    expect(invalidUuid).not.toBeValidUUID();
  });

  it('should validate emails', () => {
    const validEmail = 'test@example.com';
    const invalidEmail = 'not-an-email';
    
    expect(validEmail).toBeValidEmail();
    expect(invalidEmail).not.toBeValidEmail();
  });

  it('should validate recent dates', () => {
    const recentDate = new Date().toISOString();
    const oldDate = new Date('2020-01-01').toISOString();
    
    expect(recentDate).toBeRecentDate(5);
    expect(oldDate).not.toBeRecentDate(5);
  });
});