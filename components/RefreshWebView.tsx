/**
 * Copyright (c) 2025 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { useState } from 'react';
import { RefreshControl, type RefreshControlProps, StyleSheet } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { WebView, type WebViewProps } from 'react-native-webview';

import { useLayoutHeight } from '../hooks/useLayoutHeight';

export interface RefreshWebViewProps extends WebViewProps {
	isRefreshing: boolean;
	onRefresh?: () => void;
	refreshControlProps?: Omit<RefreshControlProps, 'enabled' | 'onRefresh' | 'refreshing'>;
}

/**
 * A WebView component that supports pulling to refresh.
 */
const RefreshWebView = React.forwardRef<WebView, RefreshWebViewProps>(
	function RefreshWebView({ isRefreshing, onRefresh, refreshControlProps = {}, ...webViewProps }, ref) {
		const { height, onLayout } = useLayoutHeight();
		const [ isAtTop, setIsAtTop ] = useState(true);
		const canRefresh = typeof onRefresh === 'function' && isAtTop;

		return (
			<ScrollView
				onLayout={onLayout}
				contentInsetAdjustmentBehavior='never'
				bounces={canRefresh}
				refreshControl={
					<RefreshControl
						{...refreshControlProps}
						enabled={canRefresh}
						onRefresh={canRefresh ? onRefresh : undefined}
						refreshing={isRefreshing}
					/>
				}
				showsVerticalScrollIndicator={false}
				showsHorizontalScrollIndicator={false}
				style={styles.view}>
				<WebView
					ref={ref}
					{...webViewProps}
					onScroll={(e) => {
						setIsAtTop(e.nativeEvent.contentOffset.y <= 0);
						webViewProps.onScroll?.(e);
					}}
					containerStyle={[ webViewProps.containerStyle, { height, flex: 0 }]}
				/>
			</ScrollView>
		);
	}
);

const styles = StyleSheet.create({
	view: {
		flex: 1
	}
});

RefreshWebView.displayName = 'RefreshWebView';

export default RefreshWebView;
