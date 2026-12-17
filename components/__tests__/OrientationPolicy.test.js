/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { render } from '@testing-library/react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import React from 'react';
import { NativeModules, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useStores } from '../../hooks/useStores';
import OrientationPolicy from '../OrientationPolicy';

jest.mock('../../hooks/useStores');
jest.mock('expo-screen-orientation', () => ({
	lockAsync: jest.fn().mockResolvedValue(),
	unlockAsync: jest.fn().mockResolvedValue(),
	OrientationLock: { LANDSCAPE: 1, PORTRAIT_UP: 2 }
}));

describe('OrientationPolicy', () => {
	const originalOS = Platform.OS;
	const originalVersion = Object.getOwnPropertyDescriptor(Platform, 'Version');
	const originalIsPad = Object.getOwnPropertyDescriptor(Platform, 'isPad');

	afterEach(() => {
		Platform.OS = originalOS;
		Object.defineProperty(Platform, 'Version', originalVersion);
		Object.defineProperty(Platform, 'isPad', originalIsPad);
		delete NativeModules.JellyfinOrientation;
		jest.clearAllMocks();
	});

	it('releases the opt-in lock when expanded without resetting the setting or forcing repeat rotations', () => {
		const setMode = jest.fn();
		NativeModules.JellyfinOrientation = { setMode };
		Platform.OS = 'ios';
		Object.defineProperty(Platform, 'Version', { configurable: true, value: '27.0' });
		Object.defineProperty(Platform, 'isPad', { configurable: true, value: false });
		const rootStore = { isWebFullscreen: false, isNativeFullscreen: false };
		const settingStore = { isRotationLockEnabled: false };
		useStores.mockReturnValue({ rootStore, settingStore });
		const viewport = (width) => (
			<SafeAreaProvider initialMetrics={{
				frame: { x: 0, y: 0, width, height: 720 },
				insets: { left: 42, right: 10, top: 18, bottom: 14 }
			}}>
				<OrientationPolicy />
			</SafeAreaProvider>
		);
		const { rerender } = render(viewport(390));
		expect(setMode.mock.calls).toEqual([[ 'automatic' ]]);

		settingStore.isRotationLockEnabled = true;
		rerender(viewport(390));
		rootStore.isNativeFullscreen = true;
		rerender(viewport(650));
		rerender(viewport(680));
		rerender(viewport(720));
		expect(setMode.mock.calls).toEqual([[ 'automatic' ], [ 'portrait' ], [ 'landscape' ], [ 'automatic' ]]);
		expect(ScreenOrientation.lockAsync).not.toHaveBeenCalled();
		expect(settingStore.isRotationLockEnabled).toBe(true);

		rerender(viewport(390));
		expect(setMode).toHaveBeenLastCalledWith('landscape');
	});
});
