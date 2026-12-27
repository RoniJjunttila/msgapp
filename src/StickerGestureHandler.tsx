// @ts-nocheck
import React, { useEffect, useState } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { StyleSheet, Dimensions,} from 'react-native';

/* rotate edellee hyppää noollaa kun uudelleen säätää */

const { width, height } = Dimensions.get('screen');

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

export default function StickerGestureHandler({ color1, onPivotUpdate, boxWidth, onRelease }) {
  const translationX = useSharedValue(110);
  const translationY = useSharedValue(10); // 320
  const prevTranslationX = useSharedValue(0);
  const prevTranslationY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const previousScale = useSharedValue(1);
  const pivot = useSharedValue({ x: width / 2, y: height / 2 });
  const previousPivot = useSharedValue({ x: width / 2, y: height   / 2 });
  const isPinching = useSharedValue(false);
  const isStickerMoveActive = useSharedValue(false);
  const [index, setIndex] = useState(0);

  const animatedStickerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translationX.value },
      { translateY: translationY.value },
      { rotate: `${rotation.value}rad` },
      { scale: scale.value },
    ],
  }));

  const panSticker = Gesture.Pan()
    .minDistance(1)
    .onStart(() => {
      prevTranslationX.value = translationX.value;
      prevTranslationY.value = translationY.value;
      isStickerMoveActive.value = true;
      const currentPivot = {x:  prevTranslationX.value, y: prevTranslationY.value, rotation: rotation.value, scale: scale.value};
      onPivotUpdate(currentPivot);
    })
    .onUpdate((event) => {
      const maxTranslateX = width  ;
      const maxTranslateY = height  ;

      translationX.value = clamp(
        prevTranslationX.value + event.translationX,
        -maxTranslateX,
        maxTranslateX
      );
      translationY.value = clamp(
        prevTranslationY.value + event.translationY,
        -maxTranslateY,
        maxTranslateY
      );
      const currentPivot = {x: translationX.value, y: translationY.value, rotation: rotation.value, scale: scale.value};
      onPivotUpdate(currentPivot);
      setIndex(index + 1);
    })
    .onEnd((event) => {
      isStickerMoveActive.value = false;
      const currentPivot = {x: translationX.value, y: translationY.value, rotation: rotation.value, scale: scale.value};
      onPivotUpdate(currentPivot);  
      onRelease(currentPivot);
    })
    .runOnJS(true);

  const pinchInput = Gesture.Pinch()
    .onBegin((event) => {
      isPinching.value = true;
      previousScale.value = scale.value;
      isStickerMoveActive.value = true;
    })
    .onUpdate((event) => {
      const scaleFactor = 0.8;
      const newScale =previousScale.value * (event.scale * scaleFactor)
      scale.value = newScale;

      const currentPivot = {x: event.translateX, y: event.translateY, rotation: rotation.value, scale: newScale};
    })
    .onEnd(() => {
      isPinching.value = false;
      previousScale.value = scale.value;
      isStickerMoveActive.value = false;
    /*   const currentPivot = {x: translationX.value, y: translationY.value, rotation: rotation.value, scale: scale.value};
      onPivotUpdate(currentPivot);  */
    })
    .runOnJS(false);

  const rotateInput = Gesture.Rotation()
    .onBegin((event) => {
      pivot.value = { x: event.anchorX, y: event.anchorY };
      previousPivot.value = pivot.value;
      isStickerMoveActive.value = true;
    })
    .onChange((event) => {
      if (isPinching.value) {
        rotation.value = event.rotation;
        const deltaPivotX = event.anchorX - previousPivot.value.x;
        const deltaPivotY = event.anchorY - previousPivot.value.y;
        pivot.value = {
          x: pivot.value.x + deltaPivotX,
          y: pivot.value.y + deltaPivotY
        };
        const currentPivot = {x: translationX.value, y: translationY.value, rotation: { x: pivot.value.x + deltaPivotX, y: pivot.value.y + deltaPivotY }, scale: scale.value};
     /*    onPivotUpdate(currentPivot); */
      }
    })
    .onEnd(() => {
      isPinching.value = false;
      previousPivot.value = pivot.value;
      isStickerMoveActive.value = false;
/*       const currentPivot = {x: translationX.value, y: translationY.value, rotation: pivot.value, scale: scale.value};
      onPivotUpdate(currentPivot); */
    })
    .runOnJS(false);

 
  return (
    <GestureDetector style={styles.container} gesture={Gesture.Simultaneous(panSticker, Gesture.Simultaneous(pinchInput, rotateInput))}>
      <Animated.View style={[animatedStickerStyle, styles.box, {backgroundColor: color1, width: boxWidth}]}></Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChangeContainer: {
    height: "90%",
    bottom: 50,
    position: "absolute",
    zIndex: 0,
    width: "100%",
  },
  box: {
    height: 120,
    position: "absolute",
    zIndex: 1,
    borderRadius: 20,
  },
});
