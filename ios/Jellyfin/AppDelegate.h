#import <Foundation/Foundation.h>
#import <React/RCTBridgeDelegate.h>
#import <UIKit/UIKit.h>

#import <Expo/Expo.h>

@interface AppDelegate : EXAppDelegateWrapper <RCTBridgeDelegate>

- (void)connectWindow:(UIWindow *)window
          application:(UIApplication *)application
              options:(UISceneConnectionOptions *)options;
- (UIInterfaceOrientationMask)orientationsForScene:(UIWindowScene *)scene;

@end
