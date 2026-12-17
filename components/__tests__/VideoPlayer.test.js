/**
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { MediaType } from '@jellyfin/sdk/lib/generated-client/models/media-type';
import { act, fireEvent, render } from '@testing-library/react-native';
import { Video, VideoFullscreenUpdate } from 'expo-av';
import React from 'react';

import { useMediaStore } from '../../stores/MediaStore';
import { useRootStore } from '../../stores/RootStore';
import VideoPlayer from '../VideoPlayer';

describe('VideoPlayer', () => {
	it('should render correctly', () => {
		const { toJSON, unmount } = render(
			<VideoPlayer />
		);

		expect(toJSON()).toMatchSnapshot();
		act(unmount);
	});

	it('does not present or reload the native player again after it has entered fullscreen', () => {
		const { container, rerender } = render(<VideoPlayer />);
		const video = container.findByType(Video);
		const load = jest.spyOn(video.instance, 'loadAsync').mockResolvedValue();
		const present = jest.spyOn(video.instance, 'presentFullscreenPlayer').mockResolvedValue();

		act(() => {
			useMediaStore.getState().set({
				type: MediaType.Video,
				uri: 'https://example.com/video',
				positionTicks: 150_000
			});
		});
		fireEvent(video, 'readyForDisplay');
		fireEvent(video, 'fullscreenUpdate', { fullscreenUpdate: VideoFullscreenUpdate.PLAYER_WILL_PRESENT });
		fireEvent(video, 'fullscreenUpdate', { fullscreenUpdate: VideoFullscreenUpdate.PLAYER_DID_PRESENT });
		rerender(<VideoPlayer />);
		fireEvent(video, 'readyForDisplay');

		expect(present).toHaveBeenCalledTimes(1);
		expect(load).toHaveBeenCalledTimes(1);
		expect(useRootStore.getState().isNativeFullscreen).toBe(true);
		expect(useMediaStore.getState().positionTicks).toBe(150_000);
	});
});
