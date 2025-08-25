/**
 * DOM-specific setup for Jest tests
 * Configures DOM environment and element behaviors
 */

// Mock DOM methods that aren't available in jsdom
Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
  value: jest.fn().mockReturnValue({
    bottom: 0,
    height: 0,
    left: 0,
    right: 0,
    top: 0,
    width: 0,
    x: 0,
    y: 0,
    toJSON: jest.fn(),
  }),
  writable: true,
});

Object.defineProperty(Element.prototype, 'getClientRects', {
  value: jest.fn().mockReturnValue([]),
  writable: true,
});

// Mock element scroll properties
Object.defineProperty(Element.prototype, 'scrollWidth', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'scrollHeight', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'clientWidth', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'clientHeight', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'offsetWidth', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'offsetHeight', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'offsetLeft', {
  value: 0,
  writable: true,
});

Object.defineProperty(Element.prototype, 'offsetTop', {
  value: 0,
  writable: true,
});

// Mock HTMLElement methods
HTMLElement.prototype.scrollTo = jest.fn();
HTMLElement.prototype.scroll = jest.fn();
HTMLElement.prototype.scrollBy = jest.fn();

// Mock range and selection APIs
global.Range = jest.fn().mockImplementation(() => ({
  collapsed: false,
  commonAncestorContainer: null,
  endContainer: null,
  endOffset: 0,
  startContainer: null,
  startOffset: 0,
  cloneContents: jest.fn(),
  cloneRange: jest.fn(),
  collapse: jest.fn(),
  compareBoundaryPoints: jest.fn(),
  createContextualFragment: jest.fn(),
  deleteContents: jest.fn(),
  detach: jest.fn(),
  extractContents: jest.fn(),
  getBoundingClientRect: jest.fn().mockReturnValue({
    bottom: 0, height: 0, left: 0, right: 0, top: 0, width: 0, x: 0, y: 0
  }),
  getClientRects: jest.fn().mockReturnValue([]),
  insertNode: jest.fn(),
  selectNode: jest.fn(),
  selectNodeContents: jest.fn(),
  setEnd: jest.fn(),
  setEndAfter: jest.fn(),
  setEndBefore: jest.fn(),
  setStart: jest.fn(),
  setStartAfter: jest.fn(),
  setStartBefore: jest.fn(),
  surroundContents: jest.fn(),
  toString: jest.fn().mockReturnValue(''),
}));

if (typeof global.document !== 'undefined') {
  global.document.createRange = jest.fn().mockImplementation(() => new Range());
  
  global.document.execCommand = jest.fn().mockReturnValue(true);
  
  global.document.queryCommandSupported = jest.fn().mockReturnValue(true);
  
  global.document.queryCommandEnabled = jest.fn().mockReturnValue(true);

  // Mock Selection API
  global.getSelection = jest.fn().mockImplementation(() => ({
    addRange: jest.fn(),
    removeAllRanges: jest.fn(),
    removeRange: jest.fn(),
    getRangeAt: jest.fn().mockReturnValue(new Range()),
    toString: jest.fn().mockReturnValue(''),
    rangeCount: 0,
    isCollapsed: false,
    anchorNode: null,
    anchorOffset: 0,
    focusNode: null,
    focusOffset: 0,
    collapse: jest.fn(),
    collapseToEnd: jest.fn(),
    collapseToStart: jest.fn(),
    containsNode: jest.fn().mockReturnValue(false),
    deleteFromDocument: jest.fn(),
    empty: jest.fn(),
    extend: jest.fn(),
    modify: jest.fn(),
    selectAllChildren: jest.fn(),
    setBaseAndExtent: jest.fn(),
    setPosition: jest.fn(),
  }));

  // Mock document.elementFromPoint
  global.document.elementFromPoint = jest.fn().mockReturnValue(null);
  
  // Mock document.elementsFromPoint
  global.document.elementsFromPoint = jest.fn().mockReturnValue([]);

  // Mock focus/blur methods
  global.document.hasFocus = jest.fn().mockReturnValue(true);
  
  // Mock hidden property for Page Visibility API
  Object.defineProperty(global.document, 'hidden', {
    value: false,
    writable: true,
  });
  
  Object.defineProperty(global.document, 'visibilityState', {
    value: 'visible',
    writable: true,
  });

  // Mock fullscreen API
  global.document.exitFullscreen = jest.fn().mockResolvedValue(undefined);
  global.document.webkitExitFullscreen = jest.fn();
  global.document.mozCancelFullScreen = jest.fn();
  global.document.msExitFullscreen = jest.fn();
  
  Object.defineProperty(global.document, 'fullscreenElement', {
    value: null,
    writable: true,
  });

  Object.defineProperty(global.document, 'webkitFullscreenElement', {
    value: null,
    writable: true,
  });

  Object.defineProperty(global.document, 'mozFullScreenElement', {
    value: null,
    writable: true,
  });

  Object.defineProperty(global.document, 'msFullscreenElement', {
    value: null,
    writable: true,
  });
}

// Mock HTMLElement fullscreen methods
if (typeof HTMLElement !== 'undefined') {
  HTMLElement.prototype.requestFullscreen = jest.fn().mockResolvedValue(undefined);
  HTMLElement.prototype.webkitRequestFullscreen = jest.fn();
  HTMLElement.prototype.mozRequestFullScreen = jest.fn();
  HTMLElement.prototype.msRequestFullscreen = jest.fn();
  
  // Mock focus methods
  HTMLElement.prototype.focus = jest.fn();
  HTMLElement.prototype.blur = jest.fn();
  
  // Mock click method
  HTMLElement.prototype.click = jest.fn();
}

// Mock window properties
Object.defineProperty(global.window, 'getComputedStyle', {
  value: jest.fn().mockImplementation(() => ({
    getPropertyValue: jest.fn().mockReturnValue(''),
    setProperty: jest.fn(),
    removeProperty: jest.fn(),
    display: 'block',
    visibility: 'visible',
    opacity: '1',
    position: 'static',
    top: 'auto',
    left: 'auto',
    right: 'auto',
    bottom: 'auto',
    width: 'auto',
    height: 'auto',
    margin: '0px',
    padding: '0px',
    border: '0px',
    fontSize: '16px',
    fontFamily: 'Arial',
    color: 'rgb(0, 0, 0)',
    backgroundColor: 'rgba(0, 0, 0, 0)',
    zIndex: 'auto',
    transform: 'none',
    transition: 'all 0s ease 0s',
  })),
  writable: true,
});

// Mock window dimensions
Object.defineProperty(global.window, 'innerWidth', {
  value: 1024,
  writable: true,
});

Object.defineProperty(global.window, 'innerHeight', {
  value: 768,
  writable: true,
});

Object.defineProperty(global.window, 'outerWidth', {
  value: 1024,
  writable: true,
});

Object.defineProperty(global.window, 'outerHeight', {
  value: 768,
  writable: true,
});

Object.defineProperty(global.window, 'screen', {
  value: {
    width: 1920,
    height: 1080,
    availWidth: 1920,
    availHeight: 1040,
    colorDepth: 24,
    pixelDepth: 24,
  },
  writable: true,
});

// Mock window scroll properties
Object.defineProperty(global.window, 'scrollX', {
  value: 0,
  writable: true,
});

Object.defineProperty(global.window, 'scrollY', {
  value: 0,
  writable: true,
});

Object.defineProperty(global.window, 'pageXOffset', {
  value: 0,
  writable: true,
});

Object.defineProperty(global.window, 'pageYOffset', {
  value: 0,
  writable: true,
});

// Mock window methods
global.window.scrollTo = jest.fn();
global.window.scroll = jest.fn();
global.window.scrollBy = jest.fn();

// Mock alert, confirm, prompt
global.window.alert = jest.fn();
global.window.confirm = jest.fn().mockReturnValue(true);
global.window.prompt = jest.fn().mockReturnValue('');

// Mock window.open
global.window.open = jest.fn().mockReturnValue({
  closed: false,
  close: jest.fn(),
  focus: jest.fn(),
  blur: jest.fn(),
  postMessage: jest.fn(),
});

// Mock history API
Object.defineProperty(global.window, 'history', {
  value: {
    pushState: jest.fn(),
    replaceState: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    go: jest.fn(),
    length: 1,
    state: null,
  },
  writable: true,
});

// Mock location API
Object.defineProperty(global, 'location', {
  value: {
    href: 'https://heartconnect.com/',
    origin: 'https://heartconnect.com',
    protocol: 'https:',
    hostname: 'heartconnect.com',
    host: 'heartconnect.com',
    port: '',
    pathname: '/',
    search: '',
    hash: '',
    assign: jest.fn(),
    replace: jest.fn(),
    reload: jest.fn(),
    toString: jest.fn().mockReturnValue('https://heartconnect.com/'),
  },
  writable: true,
});

// Mock CSS supports API
global.window.CSS = {
  supports: jest.fn().mockReturnValue(true),
  escape: jest.fn((str) => str.replace(/[^\w-]/g, '\\$&')),
};

// Mock MutationObserver
global.MutationObserver = jest.fn().mockImplementation((callback) => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  takeRecords: jest.fn().mockReturnValue([]),
}));

// Mock DOMParser
global.DOMParser = jest.fn().mockImplementation(() => ({
  parseFromString: jest.fn().mockReturnValue({
    documentElement: {
      textContent: '',
      innerHTML: '',
    },
  }),
}));

// Mock XMLSerializer
global.XMLSerializer = jest.fn().mockImplementation(() => ({
  serializeToString: jest.fn().mockReturnValue(''),
}));

// Mock FormData
global.FormData = jest.fn().mockImplementation(() => ({
  append: jest.fn(),
  delete: jest.fn(),
  get: jest.fn(),
  getAll: jest.fn().mockReturnValue([]),
  has: jest.fn().mockReturnValue(false),
  set: jest.fn(),
  entries: jest.fn().mockReturnValue([]),
  keys: jest.fn().mockReturnValue([]),
  values: jest.fn().mockReturnValue([]),
  forEach: jest.fn(),
}));

// Mock Headers for fetch API
global.Headers = jest.fn().mockImplementation((init) => {
  const headers = {};
  if (init) {
    if (Array.isArray(init)) {
      init.forEach(([key, value]) => {
        headers[key.toLowerCase()] = value;
      });
    } else if (typeof init === 'object') {
      Object.keys(init).forEach(key => {
        headers[key.toLowerCase()] = init[key];
      });
    }
  }
  
  return {
    append: jest.fn((key, value) => {
      headers[key.toLowerCase()] = value;
    }),
    delete: jest.fn((key) => {
      delete headers[key.toLowerCase()];
    }),
    get: jest.fn((key) => headers[key.toLowerCase()] || null),
    has: jest.fn((key) => headers.hasOwnProperty(key.toLowerCase())),
    set: jest.fn((key, value) => {
      headers[key.toLowerCase()] = value;
    }),
    entries: jest.fn(() => Object.entries(headers)),
    keys: jest.fn(() => Object.keys(headers)),
    values: jest.fn(() => Object.values(headers)),
    forEach: jest.fn((callback) => {
      Object.entries(headers).forEach(([key, value]) => {
        callback(value, key, headers);
      });
    }),
  };
});

// Mock Request for fetch API
global.Request = jest.fn().mockImplementation((input, init = {}) => ({
  method: init.method || 'GET',
  url: input,
  headers: new Headers(init.headers),
  body: init.body || null,
  mode: init.mode || 'cors',
  credentials: init.credentials || 'same-origin',
  cache: init.cache || 'default',
  redirect: init.redirect || 'follow',
  referrer: init.referrer || 'about:client',
  referrerPolicy: init.referrerPolicy || '',
  integrity: init.integrity || '',
  keepalive: init.keepalive || false,
  signal: init.signal || null,
  clone: jest.fn(),
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)),
  blob: jest.fn().mockResolvedValue(new Blob()),
  formData: jest.fn().mockResolvedValue(new FormData()),
  json: jest.fn().mockResolvedValue({}),
  text: jest.fn().mockResolvedValue(''),
}));

// Mock Response for fetch API
global.Response = jest.fn().mockImplementation((body, init = {}) => ({
  status: init.status || 200,
  statusText: init.statusText || 'OK',
  headers: new Headers(init.headers),
  body: body,
  bodyUsed: false,
  ok: (init.status || 200) >= 200 && (init.status || 200) < 300,
  redirected: false,
  type: 'basic',
  url: '',
  clone: jest.fn(),
  arrayBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8)),
  blob: jest.fn().mockResolvedValue(new Blob([body || ''])),
  formData: jest.fn().mockResolvedValue(new FormData()),
  json: jest.fn().mockResolvedValue(typeof body === 'string' ? JSON.parse(body) : body || {}),
  text: jest.fn().mockResolvedValue(body || ''),
}));

// Setup DOM helper utilities
global.domUtils = {
  // Helper to create mock DOM events
  createEvent: (type, eventInit = {}) => {
    const event = new Event(type, { bubbles: true, cancelable: true, ...eventInit });
    return event;
  },
  
  // Helper to create mock mouse events
  createMouseEvent: (type, eventInit = {}) => {
    const event = new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: 0,
      clientY: 0,
      ...eventInit
    });
    return event;
  },
  
  // Helper to create mock keyboard events
  createKeyboardEvent: (type, eventInit = {}) => {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: '',
      code: '',
      ...eventInit
    });
    return event;
  },
  
  // Helper to simulate element visibility
  makeVisible: (element) => {
    Object.defineProperty(element, 'offsetParent', {
      value: document.body,
      writable: true,
    });
    Object.defineProperty(element, 'offsetWidth', {
      value: 100,
      writable: true,
    });
    Object.defineProperty(element, 'offsetHeight', {
      value: 100,
      writable: true,
    });
  },
  
  // Helper to simulate element being hidden
  makeHidden: (element) => {
    Object.defineProperty(element, 'offsetParent', {
      value: null,
      writable: true,
    });
    Object.defineProperty(element, 'offsetWidth', {
      value: 0,
      writable: true,
    });
    Object.defineProperty(element, 'offsetHeight', {
      value: 0,
      writable: true,
    });
  },
  
  // Helper to mock element dimensions
  setDimensions: (element, { width = 100, height = 100, x = 0, y = 0 } = {}) => {
    element.getBoundingClientRect = jest.fn().mockReturnValue({
      width,
      height,
      left: x,
      top: y,
      right: x + width,
      bottom: y + height,
      x,
      y,
    });
    
    Object.defineProperty(element, 'offsetWidth', { value: width, writable: true });
    Object.defineProperty(element, 'offsetHeight', { value: height, writable: true });
    Object.defineProperty(element, 'clientWidth', { value: width, writable: true });
    Object.defineProperty(element, 'clientHeight', { value: height, writable: true });
  },
};