// @ts-nocheck
import { Skia, TileMode, Paragraph, Group, useFonts, TextAlign , Canvas, makeImageFromView, useFont, useSVG} from "@shopify/react-native-skia";
import React, { useEffect, useRef, useMemo, useState} from "react";
import { StyleSheet, Dimensions} from 'react-native';
import { fontPaths } from "./FontList";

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

const locationCorrectorForDiffrentFonts = {
  Akronim: [ //0
    { TimeAndLocation: { x: 50, y: 0 } },
    { TimeAndTemperature: { x: 30, y: 0 } },
    { TimeAndCoordinates: { x: 0, y: 0 } },
    { LocationAndTime: { x: 0, y: 10 } },
    { LocationAndTemperature: { x: 40, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 0, y: 10 } },
    { TextSticker:{ x: 200, y: 0 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: -5, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -5 } }
  ],
  BebasNeue: [ //1
    { TimeAndLocation: { x: 35, y: 0 } },
    { TimeAndTemperature: { x: 30, y: 0 } },
    { TimeAndCoordinates: { x: 0, y: 0 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 35, y: 0 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 0, y: 10 } },
    { TextSticker:{ x: 200, y: 0 } },
    { TemperatureAndTimeSticker: { x: 10, y: 0 } },
    { TemperatureAndLocationSticker: { x: 35, y: 0 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  BungeeInline: [ //2
    { TimeAndLocation: { x: 60, y: -10 } },
    { TimeAndTemperature: { x: 30, y: -10 } },
    { TimeAndCoordinates: { x: 20, y: -5 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 30, y: 0 } },
    { LocationAndCoordinates: { x: 0, y: -5 } },
    { Temperature: { x: 0, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 40, y: -10 } },
    { TemperatureAndLocationSticker: { x: 10, y: -10 } },
    { TemperatureAndCoordinatesSticker: { x: 10, y: -5 } }
  ],
  BungeeShade: [ //3
    { TimeAndLocation: { x: 65, y: -15 } },
    { TimeAndTemperature: { x: 19, y: -15 } },
    { TimeAndCoordinates: { x: 40, y: -10 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 30, y: -5 } },
    { LocationAndCoordinates: { x: -5, y: -10 } },
    { Temperature: { x: 0, y: 15 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 55, y: -15 } },
    { TemperatureAndLocationSticker: { x: 5, y: -15 } },
    { TemperatureAndCoordinatesSticker: { x: 20, y: -10 } }
  ],
  FascinateInline: [ //4
    { TimeAndLocation: { x: 50, y: -15 } },
    { TimeAndTemperature: { x: 35, y: -10 } },
    { TimeAndCoordinates: { x: 15, y: -5 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 30, y: -5 } },
    { LocationAndCoordinates: { x: 0, y: -5 } },
    { Temperature: { x: 0, y: 15 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 50, y: -15 } },
    { TemperatureAndLocationSticker: { x: 0, y: -10 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -10 } }
  ],
  FasterOne: [ //5
    { TimeAndLocation: { x: 55, y: 0 } },
    { TimeAndTemperature: { x: 25, y: 0 } },
    { TimeAndCoordinates: { x: 40, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 35, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 5 } },
    { Temperature: { x: 0, y: 15 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 50, y: 0 } },
    { TemperatureAndLocationSticker: { x: 20, y: 0 } },
    { TemperatureAndCoordinatesSticker: { x: 20, y: 0 } }
  ],
  Hanalei: [ //6
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 35, y: -10 } },
    { TimeAndCoordinates: { x: 10, y: -5 } },
    { LocationAndTime: { x: -15, y: 10 } },
    { LocationAndTemperature: { x: 30, y: -5 } },
    { LocationAndCoordinates: { x: -15, y: -5 } },
    { Temperature: { x: 0, y: 15 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: 0, y: -10 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -5 } }
  ],
  BitcountPropSingle: [ //7
    { TimeAndLocation: { x: 52, y: 0 } },
    { TimeAndTemperature: { x: 30, y: 0 } },
    { TimeAndCoordinates: { x: 30, y: 5 } },
    { LocationAndTime: { x: -5, y: 30 } }, 
    { LocationAndTemperature: { x: 15, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 0, y: 15 } }, 
    { TextSticker:{ x: 200, y: -10 } }, 
    { TemperatureAndTimeSticker: { x: 10, y: 0 } },
    { TemperatureAndLocationSticker: { x: 15, y: 0 } },
    { TemperatureAndCoordinatesSticker: { x: 10, y: 5 } }
  ],
  Kablammo: [ //8
    { TimeAndLocation: { x: 60, y: -5 } },
    { TimeAndTemperature: { x: 35, y: -10 } },
    { TimeAndCoordinates: { x: 20, y: -10 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 40, y: -5 } },
    { LocationAndCoordinates: { x: 0, y: -10 } }, // ei toimi
    { Temperature: { x: 10, y: 15 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -10 } },
    { TemperatureAndLocationSticker: { x: 5, y: -15 } },
    { TemperatureAndCoordinatesSticker: { x: 5, y: -10 } }
  ],
   Monofett: [ //9
    { TimeAndLocation: { x: 60, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -10 } },
    { TimeAndCoordinates: { x: 30, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 0 } },
    { LocationAndCoordinates: { x: -10, y: 0 } },
    { Temperature: { x: 15, y: 15 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 20, y: -5 } },
    { TemperatureAndLocationSticker: { x: 15, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 5, y: 0 } }
  ],
  Monoton: [ // 10
    { TimeAndLocation: { x: 55, y: -15 } },
    { TimeAndTemperature: { x: 35, y: -15 } },
    { TimeAndCoordinates: { x: 25, y: -10 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 30, y: -10 } },
    { LocationAndCoordinates: { x: 0, y: -15 } },
    { Temperature: { x: 15, y: 15 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 20, y: -15 } },
    { TemperatureAndLocationSticker: { x: 15, y: -15 } },
    { TemperatureAndCoordinatesSticker: { x: 5, y: -10 } }
  ],
  Nabla: [ //11
    { TimeAndLocation: { x: 52, y: -20 } },
    { TimeAndTemperature: { x: 30, y: -20 } },
    { TimeAndCoordinates: { x: 15, y: -20 } },
    { LocationAndTime: { x: -10, y: 5 } },
    { LocationAndTemperature: { x: 20, y: -15 } },
    { LocationAndCoordinates: { x: -20, y: -20 } },
    { Temperature: { x: 10, y: 10 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -20 } },
    { TemperatureAndLocationSticker: { x: 10, y: -20 } },
    { TemperatureAndCoordinatesSticker: { x: 5, y: -20 } }
  ],
  Oi: [ //12
    { TimeAndLocation: { x: 85, y: 0 } },
    { TimeAndTemperature: { x: 55, y: 0 } },
    { TimeAndCoordinates: { x: 55, y: 10 } },
    { LocationAndTime: { x: 0, y: 15 } },
    { LocationAndTemperature: { x: 30, y: 15 } },
    { LocationAndCoordinates: { x: 0, y: 10 } },
    { Temperature: { x: 50, y: 15 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 30, y: 0 } },
    { TemperatureAndLocationSticker: { x: 15, y: 5 } },
    { TemperatureAndCoordinatesSticker: { x: 15, y: 5 } }
  ],
  ZillaSlabHighlight: [ //13 
    { TimeAndLocation: { x: 55, y: -10 } },
    { TimeAndTemperature: { x: 35, y: -10 } },
    { TimeAndCoordinates: { x: 15, y: -10 } },
    { LocationAndTime: { x: -5, y: 100 } },
    { LocationAndTemperature: { x: 10, y: 70 } },
    { LocationAndCoordinates: { x: -10, y: 65 } },
    { Temperature: { x: 20, y: 20 } },
    { TextSticker: { x: 200, y: 0 } },
    { TemperatureAndTimeSticker: { x: 0, y: -10 } },
    { TemperatureAndLocationSticker: { x: 0, y: -10 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -10 } }
  ],
  ClimateCrisis: [ //14
    { TimeAndLocation: { x: 95, y: 10 } },
    { TimeAndTemperature: { x: 90, y: 10 } }, 
    { TimeAndCoordinates: { x: 55, y: 15 } }, 
    { LocationAndTime: { x: 0, y: 65 } }, 
    { LocationAndTemperature: { x: 40, y: 35 } }, 
    { LocationAndCoordinates: { x: -5, y: 30 } },
    { Temperature: { x: 0, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } }, 
    { TemperatureAndTimeSticker: { x: 25, y: 10 } }, 
    { TemperatureAndLocationSticker: { x: 35, y: 10 } },
    { TemperatureAndCoordinatesSticker: { x: 20, y: 15 } } 
  ],
  Rock3D: [ //15
    { TimeAndLocation: { x: 50, y: -15 } },
    { TimeAndTemperature: { x: 30, y: -15 } },
    { TimeAndCoordinates: { x: 40, y: -15 } },
    { LocationAndTime: { x: 0, y: 10 } },
    { LocationAndTemperature: { x: 10, y: -10 } },
    { LocationAndCoordinates: { x: -10, y: 0 } },
    { Temperature: { x: 20, y: 30 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -10 } },
    { TemperatureAndLocationSticker: { x: 0, y: -15 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -15 } }
  ],
  RubikBeastly: [ //16
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 30, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 25, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 15 } },
    { TextSticker:{ x: 200, y: -5 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: -5, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: -3 } }
  ],
  RubikBubbles: [ //17
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 25, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: -5, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikBurned: [ //18
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 30, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: -10, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikDistressed: [ //19
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 25, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: -10, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikGlitch: [ //20
    { TimeAndLocation: { x: 50, y: 0 } },
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 23, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: 0, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikIso: [ //21
    { TimeAndLocation: { x: 50, y: 0 } },
    { TimeAndTemperature: { x: 30, y: 0 } },
    { TimeAndCoordinates: { x: 25, y: 0 } },
    { LocationAndTime: { x: 0, y: 20 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: 0, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikPuddles: [ //22
    { TimeAndLocation: { x: 50, y: -5 } },
    { TimeAndTemperature: { x: 30, y: -10 } },
    { TimeAndCoordinates: { x: 25, y: -5 } },
    { LocationAndTime: { x: 10, y: 10 } },
    { LocationAndTemperature: { x: 30, y: 0 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: 10, y: -5 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  RubikSprayPaint: [ //23
    { TimeAndLocation: { x: 50, y: 0 } }, //ei toimi
    { TimeAndTemperature: { x: 30, y: -5 } },
    { TimeAndCoordinates: { x: 20, y: 0 } },
    { LocationAndTime: { x: 0, y: 10 } },
    { LocationAndTemperature: { x: 30, y: 5 } },
    { LocationAndCoordinates: { x: 0, y: 0 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 10, y: -5 } },
    { TemperatureAndLocationSticker: { x: 5, y: 0 } },
    { TemperatureAndCoordinatesSticker: { x: 0, y: 0 } }
  ],
  TrainOne: [ //24
    { TimeAndLocation: { x: 50, y: 0 } },
    { TimeAndTemperature: { x: 50, y: 0 } }, // ei toimi
    { TimeAndCoordinates: { x: 25, y: -10 } },
    { LocationAndTime: { x: 0, y: 0 } }, //ei toimi
    { LocationAndTemperature: { x: 30, y: -10 } },
    { LocationAndCoordinates: { x: 0, y: -15 } },
    { Temperature: { x: 20, y: 10 } },
    { TextSticker:{ x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 70, y: -15 } },
    { TemperatureAndLocationSticker: { x: 0, y: -15 } }, 
    { TemperatureAndCoordinatesSticker: { x: 0, y: -15 } }
  ],
  VT323: [ //25
    { TimeAndLocation: { x: 50, y: 5 } },
    { TimeAndTemperature: { x: 50, y: 0 } },
    { TimeAndCoordinates: { x: 10, y: 5 } },
    { LocationAndTime: { x: -35, y: 25 } },
    { LocationAndTemperature: { x: 0, y: 11 } },
    { LocationAndCoordinates: { x: -35, y: 5 } },
    { Temperature: { x: 0, y: 20 } },
    { TextSticker: { x: 200, y: -10 } },
    { TemperatureAndTimeSticker: { x: 20, y: 0 } },
    { TemperatureAndLocationSticker: { x: -5, y: 5 } },
    { TemperatureAndCoordinatesSticker: { x: -10, y: 5 } },
  ]
};

const stickerTexts = [
    "Good vibes",
    "Work Krow Work",
    "Ain't nothin' but good time",
    "It's time to go",
    "Oo honey honey",
    "Time to get it",
    "A blessing in disguise",
    "Midday mayhem",
    "Fuzy morning",
    "A dime a dozen",
    "Actions speak louder than words",
    "Adding insult to injury",
    "All in a day's work",
    "All bark and no bite",
    "All hands on deck",
    "Back to square one",
    "Ball is in your court",
    "Barking up the wrong tree",
    "Beat around the bush",
    "Better late than never",
    "Bite the bullet",
    "Break the ice",
    "Burn the midnight oil",
    "By the skin of your teeth",
    "Call it a day",
    "Cat's out of the bag",
    "Caught between a rock and a hard place",
    "Cost an arm and a leg",
    "Cross that bridge when you come to it",
    "Curiosity killed the cat",
    "Cut corners",
    "Devil's advocate",
    "Don't cry over spilled milk",
    "Down to the wire",
    "Easier said than done",
    "Every cloud has a silver lining",
    "Face the music",
    "Get a taste of your own medicine",
    "Give someone the cold shoulder",
    "Go the extra mile",
    "Good things come to those who wait",
    "Hang in there",
    "Hit the nail on the head",
    "It's not rocket science",
    "Jump the gun",
    "Kill two birds with one stone",
    "Let the cat out of the bag",
    "Make a long story short",
    "Miss the boat",
    "No pain, no gain",
    "On thin ice",
    "Piece of cake",
    "Raining cats and dogs",
    "Speak of the devil",
    "Take it with a grain of salt",
    "The ball is in your court",
    "Time flies when you're having fun",
    "When it rains, it pours"
];

export const Stickerbase = ({weatherInfo, handleStickerImage, stickerName, upperStickerText, lowerStickerText, upperStickerScale, lowerStickerScale, upperStickerX, upperStickerY, lowerStickerY, lowerStickerX, font }) => {
  if(!stickerName) return; 
  const ref = useRef(null); 
  const fontKeys = Object.keys(fontPaths);
  const selectedFont = fontKeys[font]; //8 fontti on outo
  console.log(" selectedFont is ", selectedFont)
  const correctedSizeForFonts = {
    Akronim: 1,
    BebasNeue: 1,
    BungeeInline: 1,
    BungeeShade: 1,
    FascinateInline: 1,
    FasterOne: 1,
    Hanalei: 1,
    BitcountPropSingle: 1,
    Kablammo: 0,
    Monofett: 1,
    Monoton: 1,
    Nabla: 1,
    Oi: 0.8,
    ZillaSlabHighlight: 1,
    ClimateCrisis: 0.7,
    Rock3D: 0,
    RubikBeastly: 1,
    RubikBubbles: 1,
    RubikBurned: 1,
    RubikDistressed: 1,
    RubikGlitch: 1,
    RubikIso: 1,
    RubikPuddles: 1,
    RubikSprayPaint: 1,
    TrainOne: 0,
    VT323: 1
  };

  const fontMap = locationCorrectorForDiffrentFonts[selectedFont];

  const foundObj = fontMap?.find(obj => obj?.hasOwnProperty(stickerName));

  const objValues = foundObj ? Object.values(foundObj) : [];

  const getCorrectedFontLocation = objValues[0];

//  const getCorrectedFontLocation = Object.values(locationCorrectorForDiffrentFonts[selectedFont]?.find(obj => obj?.hasOwnProperty(stickerName)))[0];

  const correction = getCorrectedFontLocation || { x: 0, y: 0 };
  const upperStickerLocationCorrectedForCustomFont = {x: correction.x + upperStickerX,  y: correction.y + upperStickerY};

  const randomizedfont = useFonts({RandomFont: [fontPaths[selectedFont]]});

  const defaultFont = useFonts({
    Default: [require("../assets/BebasNeue-Regular.ttf")]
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

  const textColors = ['black', 'red', 'white'];
  const colorIndex = Math.floor(Math.random() * textColors.length);
  const selectedColor = textColors[colorIndex];

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = new Date().getDay();
  const bShouldSelectDay = Math.random() < 0.7;
  const selectedText = bShouldSelectDay ? stickerTexts[Math.floor(Math.random() * stickerTexts.length)] : days[currentDay];

  const paragraphStyle = {
    textAlign: TextAlign.Center,
  };

 const upperText = useMemo(() => {
    if (!randomizedfont) {
      return null;
    }
   
    const textStyle = {
      color: Skia.Color('white'),
      fontFamilies: ['RandomFont'],
      fontSize: 46,
    };
    return Skia.ParagraphBuilder.Make(paragraphStyle, randomizedfont)
      .pushStyle(textStyle)
      .addText(stickerName === "TextSticker" ? selectedText : upperStickerText)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [randomizedfont, weatherInfo]);

//  console.log("stickerName ", stickerName, fontPaths[selectedFont])


 const lowerText = useMemo(() => {
    if (!defaultFont) {
      return null;
    }
  
    const textStyle = {
      color: Skia.Color('white'),
      fontFamilies: ['Default'],
      fontSize: 46,
    };

    return Skia.ParagraphBuilder.Make(paragraphStyle, defaultFont)
      .pushStyle(textStyle)
      .addText(lowerStickerText)
      .pushStyle({...textStyle, fontStyle: {weight: 500}})
      .build();
  }, [defaultFont, weatherInfo]);

  useEffect(() => {
    let mounted = true;
    let timeoutId;
    let rafId;

    if (ref.current) {
      rafId = requestAnimationFrame(() => {
        timeoutId = setTimeout(() => {
          if (!mounted || !ref.current) return;

          makeImageFromView(ref).then((img) => {
            if (!mounted) return;
            handleStickerImage(img);
          });
        }, 10);
      });
    }

    return () => {
      mounted = false;
      if (rafId) cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [weatherInfo]);

  return (
    <Canvas style={styles.canvas} ref={ref}>
      <Group>
        <Group transform={[{scaleX: upperStickerScale * correctedSizeForFonts[selectedFont]}, {scaleY: upperStickerScale * correctedSizeForFonts[selectedFont]}]}>
           <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={upperText}
            x={upperStickerLocationCorrectedForCustomFont.x - (stickerName === "TextSticker" ? 150 : 0)}
            y={upperStickerLocationCorrectedForCustomFont.y}
            width={Dimensions.get('window').width * (stickerName === "TextSticker" ? 1 : 0.6)}
          />
        </Group>
       <Group transform={[{scaleX: lowerStickerScale}, {scaleY: lowerStickerScale}]}>
          <Paragraph
            origin={{x: 60, y: 60}}
            paragraph={lowerText}
            x={lowerStickerX}
            y={lowerStickerY}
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

export default Stickerbase;