/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { act, render } from '@testing-library/react-native';
import React from 'react';

import '../../i18n';
import { useStores } from '../../hooks/useStores';
import { getAppName, getDeviceProfile, getSafeDeviceName } from '../../utils/Device';
import NativeShellWebView from '../NativeShellWebView';
import RefreshWebView from '../RefreshWebView';

jest.mock('../../hooks/useStores');
useStores.mockImplementation(() => ({
	rootStore: { clearWebFullscreen: jest.fn() },
	settingStore: {
		activeServer: 0
	},
	serverStore: {
		servers: [{
			info: {
				Version: '10.8.0'
			}
		}]
	}
}
));

jest.mock('../../utils/Device');
getAppName.mockReturnValue('Jellyfin iOS');
getDeviceProfile.mockImplementation(() => ({}));
getSafeDeviceName.mockImplementation(() => 'Test Device');

describe('NativeShellWebView', () => {
	it('should render correctly', () => {
		const { toJSON } = render(
			<NativeShellWebView />
		);

		expect(toJSON()).toMatchSnapshot();
	});

	it('releases web fullscreen on page departure, reload, error or process loss, not on resize', () => {
		const rootStore = {
			isNativeFullscreen: true,
			isWebFullscreen: false,
			set: values => Object.assign(rootStore, values),
			clearWebFullscreen: jest.fn(() => {
				rootStore.isWebFullscreen = false;
			})
		};
		useStores.mockReturnValue({
			rootStore,
			settingStore: { activeServer: 0 },
			serverStore: { servers: [{ urlString: 'https://example.com' }] }
		});
		const onProcessLost = jest.fn();
		const { container, rerender, unmount } = render(<NativeShellWebView onContentProcessDidTerminate={onProcessLost} />);
		const enter = () => container.findByType(RefreshWebView).props.onMessage({
			nativeEvent: { data: JSON.stringify({ event: 'enableFullscreen', data: { url: 'https://example.com/#/video' } }) }
		});
		const navigate = (url) => container.findByType(RefreshWebView).props.onNavigationStateChange({ url });

		act(enter);
		act(() => navigate('https://example.com/#/video'));
		rerender(<NativeShellWebView onContentProcessDidTerminate={onProcessLost} />);
		expect(rootStore.isWebFullscreen).toBe(true);

		act(() => navigate('https://example.com/#/home'));
		expect(rootStore.isWebFullscreen).toBe(false);

		for (const event of [ 'onLoadStart', 'onError', 'onHttpError', 'onContentProcessDidTerminate', 'onRenderProcessGone' ]) {
			act(enter);
			act(() => container.findByType(RefreshWebView).props[event]({ nativeEvent: {} }));
			expect(rootStore.isWebFullscreen).toBe(false);
			expect(rootStore.isNativeFullscreen).toBe(true);
		}
		expect(onProcessLost).toHaveBeenCalledTimes(1);

		act(enter);
		act(unmount);
		expect(rootStore.isWebFullscreen).toBe(false);
		expect(rootStore.isNativeFullscreen).toBe(true);
	});
});
