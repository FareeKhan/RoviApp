import React, { useState, useEffect, Fragment, useRef } from "react";
import WebView from "react-native-webview";
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  ActivityIndicator,
  BackHandler,
  Platform,
  StatusBar,
} from "react-native";
import Constants from 'expo-constants';
import { Box, NativeBaseProvider } from 'native-base';

const BASE_URL = "https://www.rovi.ae";
const PRIMARY_COLOR="#fff"

export default function App() {
  const baseUrl = BASE_URL;
  const [keyVal, setKeyVal] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [previousUrl, setPreviousUrl] = useState(baseUrl);

  const webViewRef = useRef(null);

  useEffect(() => {
    const backAction = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      } else {
        BackHandler.exitApp();
        return false;
      }
    };

    if (Platform.OS !== "ios") {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction,
      );

      return () => {
        backHandler.remove();
      };
    }
  }, [canGoBack]);

  const handleNavigationStateChange = (navState) => {
    const { url, canGoBack } = navState;
    if (
      url.includes("whatsapp") ||
      url.includes('instagram') ||
      url.includes("facebook") ||
      url.includes("twitter") ||
      url.includes("wa.me") ||
      url.includes("go_outside")
    ) {
      Linking.openURL(url);
      setPreviousUrl(baseUrl);
      setKeyVal(keyVal + 1);
      return;
    } else {
      setPreviousUrl(url);
      setCanGoBack(canGoBack);
    }
  };

  const handleWebViewMessage = (event) => {
    const { data } = event.nativeEvent;

    console.error(data);
    if (data === 'handle_back_inside_app') {
      if (webViewRef.current) {
        // webViewRef.current.goBack();
      } 
    }
  };

  const loadingView = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "white",
      }}
    >
      <ActivityIndicator color={PRIMARY_COLOR} size="large" />
    </View>
  );

  return (
    <Fragment>
      <View style={{ backgroundColor: PRIMARY_COLOR, height: Constants.statusBarHeight + 5 }}>
        <StatusBar backgroundColor={PRIMARY_COLOR} translucent barStyle="light-content" />
      </View>
      <NativeBaseProvider>
        <SafeAreaView>
          <Box safeArea minHeight={"100%"}>
            <WebView
              key={keyVal}
              ref={webViewRef}
              source={{ uri: baseUrl }}
              onNavigationStateChange={handleNavigationStateChange}
              onMessage={handleWebViewMessage} // Add this prop
              startInLoadingState={true}
              renderLoading={loadingView}
              allowsBackForwardNavigationGestures={true}
              geolocationEnabled={true}
              mixedContentMode="compatibility"
              userAgent={
                Platform.OS === 'ios'
                  ? 'Mozilla/5.0 (iPhone; CPU iPhone OS like Mac OS X) AppleWebKit (KHTML, like Gecko) Mobile Safari'
                  : 'Mozilla/5.0 (Android) ReactNativeWebView'
              }
              applicationNameForUserAgent={'CamelApp/1.1.0'}
              style={{ opacity: 0.99, minHeight: 1 }}
              cacheEnabled={false}
              sharedCookiesEnabled={true}
              javaScriptEnabled={true}
              thirdPartyCookiesEnabled={true}
              onError={(syntheticEvent) => {
                const { nativeEvent } = syntheticEvent;
                console.error('WebView error: ', nativeEvent);
                webViewRef.current?.reload();
              }}
            />
          </Box>
        </SafeAreaView>
      </NativeBaseProvider>
    </Fragment>
  );
}
