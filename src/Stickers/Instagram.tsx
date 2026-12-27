// @ts-nocheck
import { useNavigation } from "@react-navigation/native";
import {
  Canvas,
  useImage,
  Image,
  useCanvasRef,
} from "@shopify/react-native-skia";
import React from "react";
import { Dimensions, Share, View } from "react-native";

import { ModalButton } from "./ModalButton";
import { ShareButton } from "./ShareButton";
import { useStickerContext } from "./StickerContext";
import { GestureHandler } from "./GestureHandler";
const { width, height } = Dimensions.get("window");
const iconSize = 64;

export const Instagram = () => {
  const ref = useCanvasRef();
  const { stickers } = useStickerContext();
  return (
    <View style={{ flex: 1 }}>
      <Canvas style={{ flex: 1 }} ref={ref}>
        {stickers.map(({ Sticker, matrix }, index) => {
          return <Sticker key={index} matrix={matrix} />;
        })}
      </Canvas>
      {stickers.map(({ size, matrix }, index) => {
        return <GestureHandler key={index} matrix={matrix} size={size} />;
      })}
      <ShareButton
        size={iconSize}
        onPress={() => {
          const img = ref.current!.makeImageSnapshot().encodeToBase64();
          const data = `data:image/png;base64,${img}`;
          Share.share({ url: data });
        }}
      />
    </View>
  );
};
