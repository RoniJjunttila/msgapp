// @ts-nocheck
import { Skia, TileMode, Paragraph, Group, useFonts, TextAlign , Canvas, makeImageFromView} from "@shopify/react-native-skia";
import React, { useEffect, useRef, useState, useMemo} from "react";
import { StyleSheet, Dimensions} from 'react-native';

const source = Skia.RuntimeEffect.Make(`
    uniform vec4 position;
    uniform vec4 colors[4];
    vec4 main(vec2 pos) {
      vec2 uv = (pos - vec2(position.x, position.y))/vec2(position.z, position.w);
      vec4 colorA = mix(colors[0], colors[1], uv.x);
      vec4 colorB = mix(colors[2], colors[3], uv.x);
      return mix(colorA, colorB, uv.y);
    }`);

const colors = [
  0.85, 0.98, 0.38, 1.0,
  0.38, 0.85, 0.98, 1.0,
  0.98, 0.38, 0.85, 1.0,
  0.38, 0.98, 0.81, 1.0
];

export const TemperatureSticker = ({ weatherInfo, handleStickerImage }) => {
  const ref = useRef(null); 
  const font = useFonts({
    Roboto: [
      require("../../../assets/BebasNeue-Regular.ttf"),
    ]
  });

  const paragraph = useMemo(() => {
    const backgroundPaint = Skia.Paint();
    backgroundPaint.setShader(source.makeShader([0, 0, 256, 256, ...colors]));
    const foregroundPaint = Skia.Paint();
    foregroundPaint.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: 0, y: 0 },
        256,
        [Skia.Color("magenta"), Skia.Color("yellow")],
        null,
        TileMode.Clamp
      )
    );

      if (!font) {
        return null;
      }
      const paragraphStyle = {
        textAlign: TextAlign.Center
      };
      const textStyle = {
        color: Skia.Color("white"),
        fontFamilies: ["Roboto"],
        fontSize: 46,
      };

      const temp = weatherInfo?.temp ? weatherInfo.temp : "0";
      return Skia.ParagraphBuilder.Make(paragraphStyle, font)
        .pushStyle(textStyle)
        .addText(temp.toString() + "°C")
        .pushStyle({ ...textStyle, fontStyle: { weight: 500 } })
        .build();
    }, [font]);

  useEffect(() => {
     if (ref.current) {
      setTimeout(() => {
        makeImageFromView(ref).then((img) => handleStickerImage(img));
      }, 25); 
    } 
  }, []);

  return (
    <Canvas style={styles.canvas} ref={ref}>
      <Group transform={[{scaleX: 3}, {scaleY: 3}]}>
        <Paragraph
          origin={{x: 60, y: 60}}
          paragraph={paragraph}
          x={-55}
          y={0}
          width={Dimensions.get('window').width * 0.6}
        />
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


export default TemperatureSticker;
