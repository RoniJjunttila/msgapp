// @ts-nocheck
import React from 'react';
import { Dimensions } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const StickerGesture = ({
    translationX,
    translationY,
    rotation,
    scale,
    prevTranslationX,
    prevTranslationY,
    index,
    width,
    height,
    marginBottom,
    marginRight,
    handleUpdateSelectedIndex,
  }) => {
    const animatedStickerStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: translationX[index].value },
        { translateY: translationY[index].value },
        { rotate: `${rotation.value}rad` },
        { scale: scale.value },
      ],
    }));
    
    const panGesture = Gesture.Pan()
      .onStart(() => {
        prevTranslationX[index].value = translationX[index].value;
        prevTranslationY[index].value = translationY[index].value;
      })
      .onUpdate((event) => {
        translationX[index].value = prevTranslationX[index].value + event.translationX;
        translationY[index].value = prevTranslationY[index].value + event.translationY; // update home translate component
       // translationY.value = prevTranslationY.value + event.translationY; 
      })
      .onEnd((event) => {
        handleUpdateSelectedIndex(index)
      })
      .runOnJS(true);
  
    const pinchGesture = Gesture.Pinch()
      .onUpdate((event) => {
        scale.value = event.scale;
      })
      .runOnJS(false);
  
    const rotationGesture = Gesture.Rotation()
      .onUpdate((event) => {
        rotation.value = event.rotation;
      })
      .runOnJS(false);
  
    return (
      <GestureDetector gesture={Gesture.Simultaneous(panGesture, pinchGesture, rotationGesture)}>
        <Animated.View style={[animatedStickerStyle, styles.box, {width: width, height: height,     bottom: Dimensions.get('screen').width * marginBottom, right: Dimensions.get('screen').width * marginRight,}]} />
      </GestureDetector>
    );
  };
  