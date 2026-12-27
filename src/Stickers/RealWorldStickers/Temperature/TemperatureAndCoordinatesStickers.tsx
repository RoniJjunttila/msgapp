// @ts-nocheck
import { Skia, TileMode, Paragraph, Group, useFonts, TextAlign , Canvas, makeImageFromView, useFont} from "@shopify/react-native-skia";
import React, { useEffect, useRef, useMemo} from "react";
import { StyleSheet, Dimensions} from 'react-native';
import { fontPaths } from "../../FontList";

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

/* const fontPaths = {
  Akronim: require("../../../assets/Akronim-Regular.ttf"),
  BebasNeue: require("../../../assets/BebasNeue-Regular.ttf"),
  BungeeInline: require("../../../assets/BungeeInline-Regular.ttf"),
  BungeeShade: require("../../../assets/BungeeShade-Regular.ttf"),
  FascinateInline: require("../../../assets/FascinateInline-Regular.ttf"),
  FasterOne: require("../../../assets/FasterOne-Regular.ttf"),
  Hanalei: require("../../../assets/Hanalei-Regular.ttf"),
  Honk: require("../../../assets/Honk-Regular-VariableFont_MORF,SHLN.ttf"),
  Kablammo: require("../../../assets/Kablammo-Regular-VariableFont_MORF.ttf"),
  Monofett: require("../../../assets/Monofett-Regular.ttf"),
  Monoton: require("../../../assets/Monoton-Regular.ttf"),
  Nabla: require("../../../assets/Nabla-Regular-VariableFont_EDPT,EHLT.ttf"),
  Oi: require("../../../assets/Oi-Regular.ttf"),
  PaletteMosaic: require("../../../assets/PaletteMosaic-Regular.ttf"),
  RampartOne: require("../../../assets/RampartOne-Regular.ttf"),
  Rock3D: require("../../../assets/Rock3D-Regular.ttf"),
  RubikBeastly: require("../../../assets/RubikBeastly-Regular.ttf"),
  RubikBubbles: require("../../../assets/RubikBubbles-Regular.ttf"),
  RubikBurned: require("../../../assets/RubikBurned-Regular.ttf"),
  RubikDistressed: require("../../../assets/RubikDistressed-Regular.ttf"),
  RubikGlitch: require("../../../assets/RubikGlitch-Regular.ttf"),
  RubikIso: require("../../../assets/RubikIso-Regular.ttf"),
  RubikPuddles: require("../../../assets/RubikPuddles-Regular.ttf"),
  RubikSprayPaint: require("../../../assets/RubikSprayPaint-Regular.ttf"),
  TrainOne: require("../../../assets/TrainOne-Regular.ttf"),
  VT323: require("../../../assets/VT323-Regular.ttf"),
}; */


export const TemperatureAndCoordinatesStickers = ({ weatherInfo, handleStickerImage }) => {
  const ref = useRef(null); 

  const selectFont = () => {
    const index = Math.floor(Math.random() * Object.keys(fontPaths).length - 1);
    
    const fontKeys = Object.keys(fontPaths);
    const selectedFont = fontKeys[index % fontKeys.length]; 
      return useFonts({
        RandomFont: [fontPaths[selectedFont]]
      });
  }

  const randomizedfont = selectFont();

  const defaultFont = useFonts({
    Default: [require("../../../assets/BebasNeue-Regular.ttf")]
  });

  const backgroundPaint = Skia.Paint();
  backgroundPaint.setShader(source.makeShader([0, 0, 256, 256, ...colors]));

  const foregroundPaint = Skia.Paint();
  foregroundPaint.setShader(
    Skia.Shader.MakeRadialGradient(
      {x: 0, y: 0},
      256,
      [Skia.Color('magenta'), Skia.Color('yellow')],
      null,
      TileMode.Clamp,
    ),
  );

  const paragraphStyle = {
    textAlign: TextAlign.Center,
  };

 const upperText = useMemo(() => {
    const text = weatherInfo?.temp ? weatherInfo.temp.toString() + "°C" : "";

    if (!randomizedfont) {
      return null;
    }
   
    const textStyle = {
      color: Skia.Color('black'),
      fontFamilies: ['RandomFont'],
      fontSize: 46,
    };
    return Skia.ParagraphBuilder.Make(paragraphStyle, randomizedfont)
      .pushStyle(textStyle)
      .addText(text)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [randomizedfont, weatherInfo]);

 const lowerText = useMemo(() => {
    const lat = weatherInfo?.lat ? weatherInfo.lat.toFixed(4) + " °N" : "";
    const lon = weatherInfo?.lon ? weatherInfo.lon.toFixed(4) + " °E": "";
    const text = lat + ", " + lon;

    if (!defaultFont) {
      return null;
    }
  
    const textStyle = {
      color: Skia.Color('black'),
      fontFamilies: ['Default'],
      fontSize: 46,
    };

    return Skia.ParagraphBuilder.Make(paragraphStyle, defaultFont)
      .pushStyle(textStyle)
      .addText(text)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [defaultFont, weatherInfo]);

  useEffect(() => {
     if (ref.current) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          makeImageFromView(ref).then((img) => handleStickerImage(img));
        }, 10)
      })
    } 
  }, [weatherInfo]);

  return (
    <Canvas style={styles.canvas} ref={ref}>
      <Group>
        <Group transform={[{scaleX: 2}, {scaleY: 2}]}>
           <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={upperText}
            x={-60}
            y={10}
            width={Dimensions.get('window').width * 0.6}
          />
        </Group>
       <Group transform={[{scaleX: 0.5}, {scaleY: 0.5}]}>
          <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={lowerText}
            x={40}
            y={220}
            width={Dimensions.get('window').width }
          />
        </Group>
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

export default TemperatureAndCoordinatesStickers;