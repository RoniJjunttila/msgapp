// @ts-nocheck
import {
    BackdropBlur,
    Canvas,
    rect,
    rrect,
    vec,
    Rect,
    LinearGradient,
    Paint,
    Text,
    useFont,
  } from "@shopify/react-native-skia";
  import React, { useMemo } from "react";
  import { View, useWindowDimensions, StyleSheet } from "react-native";
  import { useDerivedValue, useSharedValue } from "react-native-reanimated";
  import { Gesture, GestureDetector } from "react-native-gesture-handler";

  export const SingleChatBox = () => {
    const { width, height } = useWindowDimensions();
    const CARD_WIDTH = width - 64;
    const CARD_HEIGHT = CARD_WIDTH * 0.61;
    const clip = useMemo(
      () => rrect(rect(0, 0, CARD_WIDTH, CARD_HEIGHT), 20, 20),
      [CARD_HEIGHT, CARD_WIDTH]
    );
  
    const x = useSharedValue((width - CARD_WIDTH) / 2);
    const y = useSharedValue((height - CARD_HEIGHT) / 2);
    const transform = useDerivedValue(() => [
      { translateY: x.value },
      { translateX: y.value },
    ]);
    const gesture = Gesture.Pan().onChange((e) => {
      x.value = e.changeX;
      y.value = e.changeY;
    });
    return (
      <View style={{ flex: 1 }}>
        <Canvas style={{ flex: 1 }}>
          <Background />
          <Ball r={100} c={vec(75, 75)} />
          <Ball r={50} c={vec(width, height / 2)} />
          <Ball r={100} c={vec(150, height - 200)} />
          <Ball r={75} c={vec(300, height / 2 - 200)} />
          <BackdropBlur
            clip={clip}
            blur={15}
            color="rgba(255, 255, 255, 0.1)"
            transform={transform}
          >
            <Paint>
              <LinearGradient
                start={vec(0, 0)}
                end={vec(CARD_WIDTH, 0)}
                colors={["#5DA7D2ee", "#B848D9ee"]}
              />
            </Paint>
            <Rect x={0} y={CARD_HEIGHT - 70} width={CARD_WIDTH} height={70} />
            <Text text="SUPERBANK" x={20} y={40} />
            <Text x={20} y={110} text="1234 5678 1234 5678"  />
            <Text text="VALID THRU" x={20} y={145} color="white"  />
            <Text text="12/29" x={20} y={160} color="white" />
            <Text
              text="JOHN DOE"
              x={20}
              y={185}
              color="white"
            />
          </BackdropBlur>
        </Canvas>
        <GestureDetector gesture={gesture}>
          <View style={StyleSheet.absoluteFill} />
        </GestureDetector>
      </View>
    );
  };