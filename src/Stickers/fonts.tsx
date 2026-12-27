// @ts-nocheck
import { useFonts } from "@shopify/react-native-skia";

/* export const fontMap = {
  Akronim: require("../assets/Akronim-Regular.ttf"),
  BebasNeue: require("../assets/BebasNeue-Regular.ttf"),
  BungeeInline: require("../assets/BungeeInline-Regular.ttf"),
  BungeeShade: require("../assets/BungeeShade-Regular.ttf"),
  FascinateInline: require("../assets/FascinateInline-Regular.ttf"),
  FasterOne: require("../assets/FasterOne-Regular.ttf"),
  Hanalei: require("../assets/Hanalei-Regular.ttf"),
  Honk: require("../assets/Honk-Regular-VariableFont_MORF,SHLN.ttf"),
  Kablammo: require("../assets/Kablammo-Regular-VariableFont_MORF.ttf"),
  Monofett: require("../assets/Monofett-Regular.ttf"),
  Monoton: require("../assets/Monoton-Regular.ttf"),
  Nabla: require("../assets/Nabla-Regular-VariableFont_EDPT,EHLT.ttf"),
  Oi: require("../assets/Oi-Regular.ttf"),
  PaletteMosaic: require("../assets/PaletteMosaic-Regular.ttf"),
  RampartOne: require("../assets/RampartOne-Regular.ttf"),
  Rock3D: require("../assets/Rock3D-Regular.ttf"),
  RubikBeastly: require("../assets/RubikBeastly-Regular.ttf"),
  RubikBubbles: require("../assets/RubikBubbles-Regular.ttf"),
  RubikBurned: require("../assets/RubikBurned-Regular.ttf"),
  RubikDistressed: require("../assets/RubikDistressed-Regular.ttf"),
  RubikGlitch: require("../assets/RubikGlitch-Regular.ttf"),
  RubikIso: require("../assets/RubikIso-Regular.ttf"),
  RubikPuddles: require("../assets/RubikPuddles-Regular.ttf"),
  RubikSprayPaint: require("../assets/RubikSprayPaint-Regular.ttf"),
  SixtyfourConvergence: require("../assets/SixtyfourConvergence-Regular-VariableFont_BLED,SCAN,XELA,YELA.ttf"),
  TrainOne: require("../assets/TrainOne-Regular.ttf"),
  VT323: require("../assets/VT323-Regular.ttf"),
};
 */

const fontMap = {
  Roboto: require("../assets/Akronim-Regular.ttf")
};

export const useCustomFonts = () => {
  const [fontsLoaded] = useFonts(fontMap);
  return fontsLoaded;
};
