// @ts-nocheck
import React, { useMemo } from "react";
import { Dimensions } from "react-native";
import { Skia, Canvas, TileMode, Rect, useFonts, Paragraph, Group } from "@shopify/react-native-skia";
import { useDerivedValue } from 'react-native-reanimated';
const { width, height } = Dimensions.get("window");

// background shader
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
  // #dafb61
  0.85, 0.98, 0.38, 1.0,
  // #61dafb
  0.38, 0.85, 0.98, 1.0,
  // #fb61da
  0.98, 0.38, 0.85, 1.0,
  // #61fbcf
  0.38, 0.98, 0.81, 1.0
];

export const LocationStickerRealTime = ({ rotate, weatherInfo }) => {
    const paragraph = useMemo(() => {

        // Create a background paint.
        const backgroundPaint = Skia.Paint();
        backgroundPaint.setShader(
          source.makeShader([0, 0, 256, 256, ...colors])
        );
     
        // Create a foreground paint. We use a radial gradient.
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

        const city = weatherInfo ? weatherInfo.town : "error  :(";

        const para = Skia.ParagraphBuilder.Make()
         .pushStyle(
            {
              fontFamilies: ["Roboto"],
              fontSize: 46,
              fontStyle: { weight: 500 },
              color: Skia.Color("red"),
            },
            foregroundPaint,
            backgroundPaint
          )
          .addText(city.toString())
          .pop()
          .build();
        return para;
      }, []);

      const textWidth = Dimensions.get('screen').width - (Dimensions.get('screen').width * 0.2);

      const transform = useDerivedValue(() => {
        return [
          { rotate: rotate.value }
        ]
      });

      return (
        <Paragraph transform={transform} origin={{x: 30, y: -30}} paragraph={paragraph} x={-30} y={-50} width={textWidth} />
      );
};

export const LocationStickerRealTimeSmall = ({ weatherInfo }) => {
    const paragraph = useMemo(() => {
        const backgroundPaint = Skia.Paint();
        backgroundPaint.setShader(
          source.makeShader([0, 0, 256, 256, ...colors])
        );
     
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
        const city = weatherInfo ? weatherInfo.town : "error  :(";

        const para = Skia.ParagraphBuilder.Make()
         .pushStyle(
            {
              fontFamilies: ["Roboto"],
              fontSize: 46,
              fontStyle: { weight: 500 },
              color: Skia.Color("red"),
            },
            foregroundPaint,
            backgroundPaint
          )
          .addText(city.toString())
          .pop()
          .build();
        return para;
      }, []);

      const textWidth = Dimensions.get('screen').width - (Dimensions.get('screen').width * 0.2);

      return (
        <Paragraph origin={{x: 75, y: 63}} paragraph={paragraph} x={25} y={0} width={textWidth} />
      );
};


export default LocationStickerRealTime;