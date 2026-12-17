/**
 * Copyright (c) 2026 Jellyfin Contributors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

#import "AppDelegate.h"

#import <EXSplashScreen/EXSplashScreenService.h>
#import <ExpoModulesCore/EXModuleRegistryProvider.h>

@interface SceneDelegate : UIResponder <UIWindowSceneDelegate>
@property (nonatomic, strong) UIWindow *window;
@property (nonatomic, weak) UIApplication *application;
@property (nonatomic, weak) AppDelegate *appDelegate;
@end

@implementation SceneDelegate

- (void)scene:(UIScene *)scene willConnectToSession:(UISceneSession *)session options:(UISceneConnectionOptions *)options
{
  if (![scene isKindOfClass:UIWindowScene.class]) {
    return;
  }
  // Only for forwarding SDK 46 application callbacks, never for finding a window.
  self.application = UIApplication.sharedApplication;
  self.appDelegate = (AppDelegate *)self.application.delegate;
  self.window = [[UIWindow alloc] initWithWindowScene:(UIWindowScene *)scene];
  [self.appDelegate connectWindow:self.window application:self.application options:options];
  [self scene:scene openURLContexts:options.URLContexts];
  for (NSUserActivity *activity in options.userActivities) {
    [self scene:scene continueUserActivity:activity];
  }
}

- (void)sceneDidDisconnect:(UIScene *)scene
{
  if (self.appDelegate.window == self.window) {
    // Expo removes its observers using the root's current window, before reuse.
    UIViewController *root = self.window.rootViewController;
    if (root) {
      EXSplashScreenService *splash = (EXSplashScreenService *)
        [EXModuleRegistryProvider getSingletonModuleForClass:EXSplashScreenService.class];
      [splash hideSplashScreenFor:root
                          options:EXSplashScreenDefault
                  successCallback:^(BOOL hasEffect) {}
                  failureCallback:^(NSString *message) {}];
    }
    self.appDelegate.window = nil;
  }
  self.window = nil;
}

- (UIInterfaceOrientationMask)supportedInterfaceOrientationsForWindowScene:(UIWindowScene *)windowScene
{
  return [self.appDelegate orientationsForScene:windowScene] ?: UIInterfaceOrientationMaskAll;
}

- (void)sceneDidBecomeActive:(UIScene *)scene
{
  [self.appDelegate applicationDidBecomeActive:self.application];
}

- (void)sceneWillResignActive:(UIScene *)scene
{
  [self.appDelegate applicationWillResignActive:self.application];
}

- (void)sceneDidEnterBackground:(UIScene *)scene
{
  [self.appDelegate applicationDidEnterBackground:self.application];
}

- (void)sceneWillEnterForeground:(UIScene *)scene
{
  [self.appDelegate applicationWillEnterForeground:self.application];
}

- (void)scene:(UIScene *)scene openURLContexts:(NSSet<UIOpenURLContext *> *)contexts
{
  for (UIOpenURLContext *context in contexts) {
    NSMutableDictionary *options = [NSMutableDictionary dictionary];
    options[UIApplicationOpenURLOptionsSourceApplicationKey] = context.options.sourceApplication;
    options[UIApplicationOpenURLOptionsAnnotationKey] = context.options.annotation;
    options[UIApplicationOpenURLOptionsOpenInPlaceKey] = @(context.options.openInPlace);
    [self.appDelegate application:self.application openURL:context.URL options:options];
  }
}

- (void)scene:(UIScene *)scene continueUserActivity:(NSUserActivity *)activity
{
  [self.appDelegate application:self.application continueUserActivity:activity
            restorationHandler:^(NSArray<id<UIUserActivityRestoring>> *objects) {}];
}

@end
