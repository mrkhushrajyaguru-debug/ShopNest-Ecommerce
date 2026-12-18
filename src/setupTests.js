import '@testing-library/jest-dom';

// jsdom doesn't implement scrolling – stub it so components that scroll don't crash
window.scrollTo = jest.fn();
Element.prototype.scrollIntoView = jest.fn();

// Silence React Router v7 "future flag" upgrade notices in test output
const originalWarn = console.warn;
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((msg, ...rest) => {
    if (typeof msg === 'string' && (msg.includes('React Router Future Flag') || msg.includes('[api]'))) return;
    originalWarn(msg, ...rest);
  });
});
afterAll(() => console.warn.mockRestore());
