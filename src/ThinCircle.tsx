// @ts-nocheck
import React from 'react';
import { View } from 'react-native';

const ThinCircle = ({ size, borderColor = 'black', borderWidth = 2, bottom, right }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      borderColor: borderColor,
      borderWidth: borderWidth,
    }}
  >
      <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      borderColor: "black",
      borderWidth: 1,
      bottom: bottom || 6,
      right: right || 6
    }}
  />
  </View>
);

export default ThinCircle;
