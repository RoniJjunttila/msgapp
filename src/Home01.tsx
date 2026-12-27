// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { Canvas, Circle } from "@shopify/react-native-skia";
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

const { width, height } = Dimensions.get('screen');

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export default function Home() {
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const prevTranslationX = useSharedValue(0);
  const prevTranslationY = useSharedValue(0);
  const [index, setIndex] = useState(0);

  const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translationX.value },
      { translateY: translationY.value },
      { rotate: `${rotation.value}rad` },
      { scale: scale.value },
    ],
  }));

  return (
    <>
      <Canvas style={{ width: "100%", flex: 1, position: "absolute", top: 0, left: 0, height: "100%", backgroundColor: "red" }}>
        <Circle 
          cx={translationX.value + width / 2} 
          cy={translationY.value + height / 2} 
          r={70} 
          color="cyan" 
        />
      </Canvas>

      <GestureHandlerRootView style={styles.container}>
        <GestureDetector gesture={Gesture.Simultaneous(
          Gesture.Pan()
            .onStart(() => {
              prevTranslationX.value = translationX.value;
              prevTranslationY.value = translationY.value;
            })
            .onUpdate((event) => {
              translationX.value = clamp(prevTranslationX.value + event.translationX, -width / 2, width / 2);
              translationY.value = clamp(prevTranslationY.value + event.translationY, -height / 2, height / 2);
              setIndex(index + 1);
          })
            .runOnJS(true),
          Gesture.Pinch()
            .onUpdate((event) => {
              scale.value = clamp(scale.value * event.scale, 1, 10);
            })
            .runOnJS(true),
          Gesture.Rotation()
            .onUpdate((event) => {
              rotation.value = event.rotation;
            })
            .runOnJS(true)
        )}>
          <Animated.View style={[animatedStickerStyle, styles.box]} />
        </GestureDetector>
      </GestureHandlerRootView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    width: 50,
    height: 50,
    backgroundColor: '#b58df1',
    zIndex: 1,
    borderRadius: 20,
  },
});
