import { describe, it, expect, beforeEach } from 'vitest';

describe('localStorage logic', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should save server URL to localStorage', () => {
    localStorage.setItem('serverUrl', 'http://test-server:8000');
    expect(localStorage.getItem('serverUrl')).toBe('http://test-server:8000');
  });
});