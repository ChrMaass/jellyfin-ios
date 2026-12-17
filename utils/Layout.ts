/**
 * Copyright (c) 2026 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { I18nManager } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';

/** Leave room for both the rail and content; a short phone turned sideways is still compact. */
export function isExpandedLayout({ width, height }: { width: number; height: number }, insets: EdgeInsets) {
	return width - insets.left - insets.right >= 600 && height - insets.top - insets.bottom >= 480;
}

/** Insets are physical even when Yoga mirrors the layout. */
export function getHorizontalInsetStyle({ left, right }: EdgeInsets) {
	return {
		paddingStart: I18nManager.isRTL ? right : left,
		paddingEnd: I18nManager.isRTL ? left : right
	};
}
