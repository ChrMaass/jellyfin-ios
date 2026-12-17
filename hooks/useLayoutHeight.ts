/**
 * Copyright (c) 2026 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { useCallback, useState } from 'react';
import { type LayoutChangeEvent, useWindowDimensions } from 'react-native';

/** Prefer the laid-out viewport to the window, e.g. inside a tab or sheet. */
export function useLayoutHeight() {
	const { height: windowHeight } = useWindowDimensions();
	const [ layoutHeight, setLayoutHeight ] = useState<number>();
	const onLayout = useCallback(({ nativeEvent: { layout } }: LayoutChangeEvent) => {
		setLayoutHeight(layout.height);
	}, []);

	return { height: layoutHeight ?? windowHeight, onLayout };
}
