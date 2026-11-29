import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { waitForTmap } from '@/commons/utils/tmap/runtime';

// node 환경이라 window·document를 최소한으로 흉내 낸다. setTimeout은 가짜 타이머를 그대로 쓴다
let element: object | null;
let sdk: object | undefined;

beforeEach(() => {
  vi.useFakeTimers();
  element = null;
  sdk = undefined;
  vi.stubGlobal('document', { getElementById: () => element });
  vi.stubGlobal('window', {
    get Tmapv3() {
      return sdk;
    },
    setTimeout: (fn: () => void, ms: number) => globalThis.setTimeout(fn, ms),
    clearTimeout: (id: number) => globalThis.clearTimeout(id),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('waitForTmap', () => {
  it('SDK와 컨테이너가 이미 있으면 바로 한 번 부른다', () => {
    element = {};
    sdk = { Map: () => {} };
    const onReady = vi.fn();
    waitForTmap('map', onReady);
    expect(onReady).toHaveBeenCalledOnce();
    expect(onReady).toHaveBeenCalledWith(sdk);
  });

  it('둘 다 생길 때까지 기다렸다가 한 번만 부른다', () => {
    const onReady = vi.fn();
    waitForTmap('map', onReady);
    sdk = {};
    vi.advanceTimersByTime(500);
    expect(onReady).not.toHaveBeenCalled(); // 컨테이너가 아직 없다

    element = {};
    vi.advanceTimersByTime(120);
    expect(onReady).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1000);
    expect(onReady).toHaveBeenCalledOnce();
  });

  it('취소하면 나중에 준비돼도 부르지 않는다', () => {
    const onReady = vi.fn();
    const cancel = waitForTmap('map', onReady);
    cancel();
    element = {};
    sdk = {};
    vi.advanceTimersByTime(1000);
    expect(onReady).not.toHaveBeenCalled();
  });
});
