// @ts-nocheck
import { Group, LinearGradient, Path, vec, Canvas, makeImageFromView  } from "@shopify/react-native-skia";
import React, { useEffect, useRef,} from "react";
import { StyleSheet } from 'react-native';

export const noCryingOverMilk = ({ handleStickerImage }) => {
  const ref = useRef(null); 
  const isTransformed = useRef(false);

  const scaleFactor = 0.5;

  useEffect(() => {
    if (ref.current) {
      setTimeout(() => {
        makeImageFromView(ref).then((img) => handleStickerImage(img));
      }, 25); 
    }
  }, [ref]);

  return (
    <Canvas style={styles.canvas} ref={ref}>
        <Group transform={[{scaleX: 1}, {scaleY: 1}, {translateY: -150}]}>

        </Group>
  </Canvas>
  );
};

const styles = StyleSheet.create({
  canvas: {
    width: '100%',
    flex: 1,
    position: 'absolute',
    zIndex: 0,
    top: 0,
    left: 0,
    height: '50%',
  },
});

export const noCryingOverMilkSmall = () => {
  return(
    <Group transform={[{scaleX: 0.3}, {scaleY: 0.3}]}>
        
    </Group>
  )
}

export default noCryingOverMilk;
