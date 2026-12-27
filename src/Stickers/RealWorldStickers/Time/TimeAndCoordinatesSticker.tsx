// @ts-nocheck
import { Skia, TileMode, Paragraph, Group, useFonts, TextAlign , Canvas, makeImageFromView} from "@shopify/react-native-skia";
import React, { useEffect, useRef, useMemo} from "react";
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

export const TimeAndCoordinatesSticker = ({ weatherInfo, handleStickerImage }) => {
  const ref = useRef(null); 
  const font = useFonts({
    Roboto: [
      require("../../../assets/BebasNeue-Regular.ttf"),
    ]
  });

 const upperText = useMemo(() => {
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

    const time = new Date();
    const hours =
      time.getHours() < 10 ? '0' + time.getHours() : time.getHours();
    const minutes =
      time.getMinutes() < 10 ? '0' + time.getMinutes() : time.getMinutes();

    const text = hours + ':' + minutes;

    if (!font) {
      return null;
    }
    const paragraphStyle = {
      textAlign: TextAlign.Center,
    };
    const textStyle = {
      color: Skia.Color('black'),
      fontFamilies: ['Roboto'],
      fontSize: 46,
    };
    return Skia.ParagraphBuilder.Make(paragraphStyle, font)
      .pushStyle(textStyle)
      .addText(text)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [font]);

 const lowerText = useMemo(() => {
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

    const lat = weatherInfo?.lat ? weatherInfo.lat.toFixed(4) + " °N" : "";
    const lon = weatherInfo?.lon ? weatherInfo.lon.toFixed(4) + " °E": "";
    const text = lat + ", " + lon;

    if (!font) {
      return null;
    }
    const paragraphStyle = {
      textAlign: TextAlign.Center,
    };
    const textStyle = {
      color: Skia.Color('black'),
      fontFamilies: ['Roboto'],
      fontSize: 46,
    };
    return Skia.ParagraphBuilder.Make(paragraphStyle, font)
      .pushStyle(textStyle)
      .addText(text)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [font]);

  useEffect(() => {
     if (ref.current) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          makeImageFromView(ref).then((img) => handleStickerImage(img));
        }, 10)
      })
    } 
  }, []);

  return (
    <Canvas style={styles.canvas} ref={ref}>
      <Group>
        <Group transform={[{scaleX: 2}, {scaleY: 2}]}>
          <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={upperText}
            x={-75}
            y={10}
            width={Dimensions.get('window').width * 0.6}
          />
        </Group >
        <Group transform={[{scaleX: 0.5}, {scaleY: 0.5}]}>
          <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={lowerText}
            x={20}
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

export default TimeAndCoordinatesSticker;
