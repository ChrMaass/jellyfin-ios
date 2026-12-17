/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { WebView } from 'react-native-webview';

import RefreshWebView from '../RefreshWebView';

describe('RefreshWebView', () => {
	it('should render', () => {
		const { toJSON } = render(
			<RefreshWebView
				isRefreshing={false}
			/>
		);

		expect(toJSON()).toMatchSnapshot();
	});

	it('resizes the existing web view to the measured viewport and keeps its source and ref', () => {
		const source = { uri: 'https://example.com' };
		const ref = React.createRef();
		const { container, rerender } = render(
			<RefreshWebView ref={ref} source={source} isRefreshing={false} onRefresh={jest.fn()} />
		);
		const scrollView = container.findByType(ScrollView);
		const originalWebView = ref.current;

		fireEvent(scrollView, 'layout', { nativeEvent: { layout: { height: 340, width: 300 } } });
		expect(StyleSheet.flatten(container.findByType(WebView).props.containerStyle).height).toBe(340);

		rerender(<RefreshWebView ref={ref} source={source} isRefreshing={false} />);
		fireEvent(scrollView, 'layout', { nativeEvent: { layout: { height: 505, width: 720 } } });
		const webView = container.findByType(WebView);
		expect(StyleSheet.flatten(webView.props.containerStyle).height).toBe(505);
		expect(webView.props.source).toBe(source);
		expect(ref.current).toBe(originalWebView);
	});
});
