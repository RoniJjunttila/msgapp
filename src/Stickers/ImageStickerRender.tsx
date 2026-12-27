// @ts-nocheck
import { Image } from "@shopify/react-native-skia";
import React from "react";
import { useDerivedValue } from 'react-native-reanimated';

export const ImageStickerRender = ({ image, rotate, type }) => {

  const xy = {
    'time_and_location_sticker': [-10, -250],
    'time_and_temperature_sticker': [-40, -250],
    'time_and_coordinates_sticker': [-10, -250],

    'location': [-10, -70],
    'location_and_coordinates_sticker': [-10, -250],
    'location_and_temperature_sticker': [-10, -250],
    'location_and_time_sticker': [-10, -250],
    
    'temperature_sticker': [-10, -250],
    'temperature_and_coordinates_sticker': [-10, -250],
    'temperature_and_location_sticker': [-10, -250],
    'temperature_and_time_sticker': [-10, -250],

    'weather_sticker': [-60, -230],
 
    'thanks_sticker': [-15, -230],
    'hello_sticker': [-20, -270],
    'get_me_some_coffee_sticker': [50, 50],
    'no_crying_over_milk_sticker': [50, 50],
    'not_today_sticker': [0, -240],
    'cat_is_out_of_the_bag_sticker': [-30, -240],
    'call_it_a_day_sticker': [50, 50],
    'better_late_than_never_sticker': [50, 50],
  } 

  /* tee tää */
  const origin = {
    'time_and_location_sticker': { x: 50, y: -30 },

    'weather_sticker': { x: 50, y: -30 }, 
    
    'time_and_temperature_sticker': { x: 50, y: -30 },
    'time_and_coordinates_sticker': { x: 50, y: -30 },

    'location':  { x: 50, y: -30 },
    'location_and_coordinates_sticker': { x: 50, y: -30 },
    'location_and_temperature_sticker': { x: 50, y: -30 },
    'location_and_time_sticker': { x: 50, y: -30 },
    
    'temperature_sticker': { x: 50, y: -30 },
    'temperature_and_coordinates_sticker': { x: 50, y: -30 },
    'temperature_and_location_sticker': { x: 50, y: -30 },
    'temperature_and_time_sticker': { x: 50, y: -30 },

    'thanks_sticker': { x:60, y: 20 },
    'hello_sticker': { x: 60, y: -20 }, 
    'get_me_some_coffee_sticker': { x: 0, y: 0 },
    'no_crying_over_milk_sticker': { x: 0, y: 0 },
    'not_today_sticker': { x: 0, y: 0 },
    'cat_is_out_of_the_bag_sticker': { x: 0, y: 0 },
    'call_it_a_day_sticker': { x: 0, y: 0 },
    'better_late_than_never_sticker': { x: 0, y: 0 },
  }

  const correctedLocation = xy[type] || [0,0]

  const correctOrigin = origin[type] || { x:0 , y:0 }

  const transform = useDerivedValue(() => {
    return [
      { rotate: rotate.value }
    ]
  });

  return (
    <Image transform={transform} origin={correctOrigin} image={image} height={500} width={150} x={correctedLocation[0]} y={correctedLocation[1]}/> //width150
 );
};

export default ImageStickerRender;
