#import "AppDelegate.h"

#import <EXScreenOrientation/EXScreenOrientationRegistry.h>
#import <EXSplashScreen/EXSplashScreenService.h>
#import <ExpoModulesCore/EXModuleRegistryProvider.h>

#import <React/RCTBridge.h>
#import <React/RCTBundleURLProvider.h>
#import <React/RCTRootView.h>
#import <React/RCTLinkingManager.h>
#import <React/RCTConvert.h>

#import <React/RCTAppSetupUtils.h>

#if RCT_NEW_ARCH_ENABLED
#import <React/CoreModulesPlugins.h>
#import <React/RCTCxxBridgeDelegate.h>
#import <React/RCTFabricSurfaceHostingProxyRootView.h>
#import <React/RCTSurfacePresenter.h>
#import <React/RCTSurfacePresenterBridgeAdapter.h>
#import <ReactCommon/RCTTurboModuleManager.h>

#import <react/config/ReactNativeConfig.h>

static NSString *const kRNConcurrentRoot = @"concurrentRoot";

@interface AppDelegate () <RCTCxxBridgeDelegate, RCTTurboModuleManagerDelegate> {
  RCTTurboModuleManager *_turboModuleManager;
  RCTSurfacePresenterBridgeAdapter *_bridgeAdapter;
  std::shared_ptr<const facebook::react::ReactNativeConfig> _reactNativeConfig;
  facebook::react::ContextContainer::Shared _contextContainer;
}
@end
#endif

@interface JellyfinOrientation : NSObject <RCTBridgeModule>
@property (nonatomic, weak) UIWindow *window;
@property (nonatomic) UIInterfaceOrientationMask preference;
@end

@implementation JellyfinOrientation

RCT_EXPORT_PRE_REGISTERED_MODULE(JellyfinOrientation)

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

- (UIInterfaceOrientationMask)orientationsForScene:(UIWindowScene *)scene
{
  if (!self.preference || !scene || scene != self.window.windowScene || scene.sizeRestrictions) {
    return UIInterfaceOrientationMaskAll;
  }
  id<UICoordinateSpace> space;
#if __IPHONE_OS_VERSION_MAX_ALLOWED >= 260000
  if (@available(iOS 26, *)) {
    UIWindowSceneGeometry *geometry = scene.effectiveGeometry;
    if (geometry.isInteractivelyResizing || geometry.isInterfaceOrientationLocked) {
      return UIInterfaceOrientationMaskAll;
    }
    space = geometry.coordinateSpace;
  } else
#endif
  {
    space = scene.coordinateSpace;
  }
  return CGSizeEqualToSize(space.bounds.size, scene.screen.coordinateSpace.bounds.size)
    ? self.preference : UIInterfaceOrientationMaskAll;
}

RCT_EXPORT_METHOD(setMode:(NSString *)mode)
{
#if __IPHONE_OS_VERSION_MAX_ALLOWED >= 160000
  if (@available(iOS 16, *)) {
    if ([mode isEqualToString:@"portrait"]) {
      self.preference = UIInterfaceOrientationMaskPortrait;
    } else if ([mode isEqualToString:@"landscape"]) {
      self.preference = UIInterfaceOrientationMaskLandscape;
    } else {
      self.preference = UIInterfaceOrientationMaskAll;
    }

    UIViewController *root = self.window.rootViewController;
    [root setNeedsUpdateOfSupportedInterfaceOrientations];
    UIWindowScene *scene = self.window.windowScene;
    UIInterfaceOrientationMask mask = [self orientationsForScene:scene];
    if (mask == UIInterfaceOrientationMaskAll || !(root.supportedInterfaceOrientations & mask)) {
      return;
    }
    UIWindowSceneGeometryPreferencesIOS *preferences =
      [[UIWindowSceneGeometryPreferencesIOS alloc] initWithInterfaceOrientations:mask];
    [scene requestGeometryUpdateWithPreferences:preferences errorHandler:^(NSError *error) {
      // Geometry is a preference; UIKit may decline it during a transition.
    }];
  }
#endif
}

@end

@interface AppDelegate ()
@property (nonatomic, strong) JellyfinOrientation *orientation;
@property (nonatomic, strong) UIViewController *reactRoot;
@property (nonatomic, copy) NSDictionary *launchOptions;
@property (nonatomic) BOOL expoStarted;
@end

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  RCTAppSetupPrepareApp(application);
  self.orientation = [JellyfinOrientation new];
  self.launchOptions = launchOptions;
  if (application.applicationState == UIApplicationStateBackground) {
    // A background fetch may not connect a scene at all.
    [self startExpo:application];
  }
  return YES;
}

- (void)startExpo:(UIApplication *)application
{
  if (!self.expoStarted) {
    self.expoStarted = YES;
    [super application:application didFinishLaunchingWithOptions:self.launchOptions];
  }
}

- (void)connectWindow:(UIWindow *)window
          application:(UIApplication *)application
              options:(UISceneConnectionOptions *)options
{
  // SDK 46 modules still read the inherited app delegate window.
  self.window = window;
  self.orientation.window = window;
  BOOL firstWindow = !self.reactRoot;
  if (firstWindow) {
    NSMutableDictionary *launch = [self.launchOptions mutableCopy] ?: [NSMutableDictionary dictionary];
    UIOpenURLContext *context = options.URLContexts.anyObject;
    if (context) {
      launch[UIApplicationLaunchOptionsURLKey] = context.URL;
      launch[UIApplicationLaunchOptionsSourceApplicationKey] = context.options.sourceApplication;
      launch[UIApplicationLaunchOptionsAnnotationKey] = context.options.annotation;
    }
    for (NSUserActivity *activity in options.userActivities) {
      if ([activity.activityType isEqualToString:NSUserActivityTypeBrowsingWeb]) {
        launch[UIApplicationLaunchOptionsUserActivityDictionaryKey] = @{
          UIApplicationLaunchOptionsUserActivityTypeKey: activity.activityType,
          @"UIApplicationLaunchOptionsUserActivityKey": activity
        };
        break;
      }
    }
    self.launchOptions = launch;
    self.reactRoot = [self createReactRootWithOptions:launch];
  }
  window.rootViewController = self.reactRoot;
  [window makeKeyAndVisible];
  if (firstWindow) {
    if (self.expoStarted) {
      // A background launch ran the subscribers before there was a key window.
      // Attach only their UI state, without replaying the launch callbacks.
      EXSplashScreenService *splash = (EXSplashScreenService *)
        [EXModuleRegistryProvider getSingletonModuleForClass:EXSplashScreenService.class];
      [splash showSplashScreenFor:self.reactRoot options:EXSplashScreenDefault];
      EXScreenOrientationRegistry *registry = (EXScreenOrientationRegistry *)
        [EXModuleRegistryProvider getSingletonModuleForClass:EXScreenOrientationRegistry.class];
      [registry updateCurrentScreenOrientation];
    } else {
      [self startExpo:application];
    }
    self.launchOptions = nil;
  }
}

- (UIViewController *)createReactRootWithOptions:(NSDictionary *)launchOptions
{
  RCTBridge *bridge = [self.reactDelegate createBridgeWithDelegate:self launchOptions:launchOptions];

#if RCT_NEW_ARCH_ENABLED
  _contextContainer = std::make_shared<facebook::react::ContextContainer const>();
  _reactNativeConfig = std::make_shared<facebook::react::EmptyReactNativeConfig const>();
  _contextContainer->insert("ReactNativeConfig", _reactNativeConfig);
  _bridgeAdapter = [[RCTSurfacePresenterBridgeAdapter alloc] initWithBridge:bridge contextContainer:_contextContainer];
  bridge.surfacePresenter = _bridgeAdapter.surfacePresenter;
#endif

  NSDictionary *initProps = [self prepareInitialProps];
  UIView *rootView = [self.reactDelegate createRootViewWithBridge:bridge moduleName:@"main" initialProperties:initProps];

  rootView.backgroundColor = [UIColor whiteColor];
  UIViewController *rootViewController = [self.reactDelegate createRootViewController];
  rootViewController.view = rootView;
  return rootViewController;
}

- (UIInterfaceOrientationMask)orientationsForScene:(UIWindowScene *)scene
{
  return [self.orientation orientationsForScene:scene] ?: UIInterfaceOrientationMaskAll;
}

- (UIInterfaceOrientationMask)application:(UIApplication *)application supportedInterfaceOrientationsForWindow:(UIWindow *)window
{
  return [self orientationsForScene:window.windowScene];
}

- (NSArray<id<RCTBridgeModule>> *)extraModulesForBridge:(RCTBridge *)bridge
{
  return @[self.orientation];
}

/// This method controls whether the `concurrentRoot`feature of React18 is turned on or off.
///
/// @see: https://reactjs.org/blog/2022/03/29/react-v18.html
/// @note: This requires to be rendering on Fabric (i.e. on the New Architecture).
/// @return: `true` if the `concurrentRoot` feture is enabled. Otherwise, it returns `false`.
- (BOOL)concurrentRootEnabled
{
  // Switch this bool to turn on and off the concurrent root
  return true;
}

- (NSDictionary *)prepareInitialProps
{
  NSMutableDictionary *initProps = [NSMutableDictionary new];
#if RCT_NEW_ARCH_ENABLED
  initProps[kRNConcurrentRoot] = @([self concurrentRootEnabled]);
#endif
  return initProps;
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

// Linking API
- (BOOL)application:(UIApplication *)application openURL:(NSURL *)url options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options {
  return [super application:application openURL:url options:options] || [RCTLinkingManager application:application openURL:url options:options];
}

// Universal Links
- (BOOL)application:(UIApplication *)application continueUserActivity:(nonnull NSUserActivity *)userActivity restorationHandler:(nonnull void (^)(NSArray<id<UIUserActivityRestoring>> * _Nullable))restorationHandler {
  BOOL result = [RCTLinkingManager application:application continueUserActivity:userActivity restorationHandler:restorationHandler];
  return [super application:application continueUserActivity:userActivity restorationHandler:restorationHandler] || result;
}

// Explicitly define remote notification delegates to ensure compatibility with some third-party libraries
- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken
{
  return [super application:application didRegisterForRemoteNotificationsWithDeviceToken:deviceToken];
}

// Explicitly define remote notification delegates to ensure compatibility with some third-party libraries
- (void)application:(UIApplication *)application didFailToRegisterForRemoteNotificationsWithError:(NSError *)error
{
  return [super application:application didFailToRegisterForRemoteNotificationsWithError:error];
}

// Explicitly define remote notification delegates to ensure compatibility with some third-party libraries
- (void)application:(UIApplication *)application didReceiveRemoteNotification:(NSDictionary *)userInfo fetchCompletionHandler:(void (^)(UIBackgroundFetchResult))completionHandler
{
  return [super application:application didReceiveRemoteNotification:userInfo fetchCompletionHandler:completionHandler];
}

#if RCT_NEW_ARCH_ENABLED

#pragma mark - RCTCxxBridgeDelegate

- (std::unique_ptr<facebook::react::JSExecutorFactory>)jsExecutorFactoryForBridge:(RCTBridge *)bridge
{
  _turboModuleManager = [[RCTTurboModuleManager alloc] initWithBridge:bridge
                                                             delegate:self
                                                            jsInvoker:bridge.jsCallInvoker];
  return RCTAppSetupDefaultJsExecutorFactory(bridge, _turboModuleManager);
}

#pragma mark RCTTurboModuleManagerDelegate

- (Class)getModuleClassFromName:(const char *)name
{
  return RCTCoreModulesClassProvider(name);
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const std::string &)name
                                                      jsInvoker:(std::shared_ptr<facebook::react::CallInvoker>)jsInvoker
{
  return nullptr;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const std::string &)name
                                                     initParams:
                                                         (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return nullptr;
}

- (id<RCTTurboModule>)getModuleInstanceFromClass:(Class)moduleClass
{
  return RCTAppSetupDefaultModuleFromClass(moduleClass);
}

#endif

@end
