// Mock for node-fetch ES module
const mockResponse = {
  ok: true,
  status: 200,
  statusText: 'OK',
  headers: new Map(),
  json: jest.fn().mockResolvedValue({}),
  text: jest.fn().mockResolvedValue(''),
  blob: jest.fn().mockResolvedValue(new Blob()),
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(0)),
  clone: jest.fn().mockReturnThis()
};

const mockFetch = jest.fn().mockResolvedValue(mockResponse);

// ES module export
export default mockFetch;

// CommonJS export for compatibility
module.exports = mockFetch;
module.exports.default = mockFetch;