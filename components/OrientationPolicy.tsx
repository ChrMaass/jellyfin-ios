/**
 * Copyright (c) 2026 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect } from 'react';
import { NativeModules, Platform } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStores } from '../hooks/useStores';
import { isFullscreen } from '../stores/RootStore';
import { isExpandedLayout } from '../utils/Layout';

const OrientationPolicy = () => {
	const { rootStore, settingStore } = useStores();
	const frame = useSafeAreaFrame();
	const insets = useSafeAreaInsets();

	// A wide AND tall window should remain free to resize, including when
	// fullscreen playback is active. Width alone also matches rotated phones.
	const preferredMode = isFullscreen(rootStore) ? 'landscape' : 'portrait';
	const shouldLock = settingStore.isRotationLockEnabled && !isExpandedLayout(frame, insets);
	const mode = shouldLock ? preferredMode : 'automatic';

	useEffect(() => {
		if (Platform.OS === 'ios') {
			// Don't restrict multitasking on iPad. Modern iOS needs a scene-aware
			// request instead of the legacy Expo module's forced device rotation.
			if (Platform.isPad) return;
			if (Number.parseInt(String(Platform.Version), 10) >= 16) {
				NativeModules.JellyfinOrientation?.setMode(mode);
				return;
			}
		}

		const request = mode === 'automatic' ? ScreenOrientation.unlockAsync() :
			ScreenOrientation.lockAsync(mode === 'landscape' ?
				ScreenOrientation.OrientationLock.LANDSCAPE :
				ScreenOrientation.OrientationLock.PORTRAIT_UP);
		request.catch(console.debug);
	}, [ mode ]);

	return null;
};

export default OrientationPolicy;
