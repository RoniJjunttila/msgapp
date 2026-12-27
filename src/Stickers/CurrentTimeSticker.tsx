// @ts-nocheck
import React, { useMemo } from "react";
import { Dimensions } from "react-native";
import { Skia, TileMode, Paragraph, Group, useFonts, TextAlign } from "@shopify/react-native-skia";
import { useDerivedValue } from 'react-native-reanimated';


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
  0.85, 0.98, 0.38, 1.0,
  0.38, 0.85, 0.98, 1.0,
  0.98, 0.38, 0.85, 1.0,
  0.38, 0.98, 0.81, 1.0
];
export const CurrenTimeSticker = ({ x, y, rotate }) => {
    const fontSize = 32;
    //const font = useFont(require("../assets/BungeeInline-Regular.ttf"), fontSize);

    const font = useFonts({
      Roboto: [
        require("../assets/Nabla-Regular-VariableFont_EDPT,EHLT.ttf"),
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
  
      const time = new Date();
      const hours = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
      const minutes = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
      const currentTime = hours + ':' + minutes;
  
/*       const para = Skia.ParagraphBuilder.Make(font)
        .pushStyle({
          fontFamilies: ['BungeeInline'],
          fontSize: 46,
          fontStyle: { weight: 500 },
          color: Skia.Color("black"),
        })
        .addText(currentTime)
        .pop()
        .build();
      return para;
    }, [font]);

    const transform = useDerivedValue(() => {
      return [
        { rotate: rotate.value }
      ]
    }); */

        if (!font) {
          return null;
        }
        const paragraphStyle = {
          textAlign: TextAlign.Center
        };
        const textStyle = {
          color: Skia.Color("black"),
          fontFamilies: ["Roboto"],
          fontSize: 46,
        };
        return Skia.ParagraphBuilder.Make(paragraphStyle, font)
          .pushStyle(textStyle)
          .addText(currentTime)
          .pushStyle({ ...textStyle, fontStyle: { weight: 500 } })
          .build();
      }, [font]);

      const transform = useDerivedValue(() => {
        return [
          { translateX: -70 },
          { translateY: -70 },
          { rotate: rotate.value }
        ]
      }); 

    return (
      <Paragraph transform={transform}  origin={{ x: 110, y: 40 }} paragraph={paragraph} x={0} y={0} width={ Dimensions.get("window").width * 0.6}/>
    );
  };

export const CurrenTimeStickerSmall = () => {
    const font = useFonts({
      Roboto: [
        require("../assets/Nabla-Regular-VariableFont_EDPT,EHLT.ttf"),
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
  
      const time = new Date();
      const hours = time.getHours() < 10 ? "0" + time.getHours() : time.getHours();
      const minutes = time.getMinutes() < 10 ? "0" + time.getMinutes() : time.getMinutes();
      const currentTime = hours + '.' + minutes;
  
      if (!font) {
        return null;
      }
      const paragraphStyle = {
        textAlign: TextAlign.Center
      };
      const textStyle = {
        color: Skia.Color("black"),
        fontFamilies: ["Roboto"],
        fontSize: 46,
      };
      return Skia.ParagraphBuilder.Make(paragraphStyle, font)
        .pushStyle(textStyle)
        .addText(currentTime)
        .pushStyle({ ...textStyle, fontStyle: { weight: 500 } })
        .build();
    }, [font]);

    return (
      <Paragraph origin={{ x: 60, y: 60 }} paragraph={paragraph} x={5} y={-10} width={ Dimensions.get("window").width * 0.4}/>
    );
  };

  export default CurrenTimeSticker;
  