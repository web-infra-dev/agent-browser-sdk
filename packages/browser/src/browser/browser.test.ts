/*
 * Copyright (c) 2025 Bytedance, Inc. and its affiliates.
 * SPDX-License-Identifier: Apache-2.0
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Browser } from './browser';

import type {
  Browser as PuppeteerBrowser,
  LaunchOptions,
} from 'puppeteer-core';

const mocks = vi.hoisted(() => ({
  launch: vi.fn(),
  connect: vi.fn(),
  getEnvInfo: vi.fn(),
  createTabs: vi.fn(),
}));

vi.mock('puppeteer-core', () => ({
  launch: mocks.launch,
  connect: mocks.connect,
}));

vi.mock('@agent-infra/browser-finder', () => ({
  BrowserFinder: class {
    findBrowser() {
      return { path: '/test/chrome' };
    }
  },
}));

vi.mock('../env', () => ({
  getEnvInfo: mocks.getEnvInfo,
}));

vi.mock('../tabs/tabs', () => ({
  Tabs: {
    create: mocks.createTabs,
  },
}));

describe('Browser.create', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    const puppeteerBrowser = {
      on: vi.fn(),
      wsEndpoint: vi.fn().mockReturnValue('ws://test'),
    } as unknown as PuppeteerBrowser;
    mocks.launch.mockResolvedValue(puppeteerBrowser);
    mocks.getEnvInfo.mockResolvedValue({
      osName: 'Linux',
      browserName: 'Chrome',
      browserVersion: '140',
    });
    mocks.createTabs.mockResolvedValue({});
  });

  it('falls back to default launch options when launchOrConnect is undefined', async () => {
    await Browser.create({
      launchOrConnect: undefined,
    } as unknown as { launchOrConnect: LaunchOptions });

    expect(mocks.launch).toHaveBeenCalledOnce();
    expect(mocks.launch).toHaveBeenCalledWith(
      expect.objectContaining({
        executablePath: '/test/chrome',
        defaultViewport: expect.objectContaining({
          width: 1280,
          height: 1024,
        }),
      }),
    );
  });
});
