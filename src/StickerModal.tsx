// @ts-nocheck
import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image as RnImage,
} from 'react-native';
import {
  Canvas,
  Group,
} from '@shopify/react-native-skia';
import {
  faX,
} from '@fortawesome/free-solid-svg-icons';

import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';

import HelloSticker, { HelloStickerSmall } from './Stickers/HelloSticker';
import ThankYouSticker, { ThankYouStickerSmall } from './Stickers/ThankYouSticker';
import LocationStickerRealTime, { LocationStickerRealTimeSmall } from './Stickers/LocationStickerRealTime';
import CurrentTimeSticker, { CurrenTimeStickerSmall } from './Stickers/CurrentTimeSticker';
import Weather, { WeatherSmall } from './Stickers/Weather';
import CatIsOutTheBag, { CatIsOutTheBagSmall } from './Stickers/CatIsOutTheBag';
import BetterLateThanNever, { BetterLateThanNeverSmall } from './Stickers/BetterLateThanNever';
import CallItADay, { CallItADaySmall } from './Stickers/CallItADay';
import NoCryingOverMilk, { NoCryingOverMilkSmall } from './Stickers/NoCryingOverMilk';
import GetMeSomeCoffee, { GetMeSomeCoffeeSmall } from './Stickers/GetMeSomeCoffee';
import NotToday, { NotTodaySmall } from './Stickers/NotToday';

import { useSharedValue } from 'react-native-reanimated';
import { ImageStickerRender } from './Stickers/ImageStickerRender';

/* kuva save pitäs tapahtua pitäs tapahtua photoedtorissa eikä tllää */

const StickerModal = ({closeStickerModal, addSticker, addNewStickerImageToCollection, weatherInfo}) => {
  const [imageStickers, setImageStickers] = useState([]);
  
/*   const handleStickerImage = (image) => {
    addNewStickerImageToCollection(image);
  };

  const stickersRequireSaving = [
    null,
    null,
    <HelloSticker key={0} handleStickerImage={handleStickerImage} />,
    <ThankYouSticker key={1} handleStickerImage={handleStickerImage} />,
  ]; */

  const handleSelect = (index) => {
/*     console.log(index)
    setImageStickers(stickersRequireSaving[index]) */
    closeStickerModal()
    addSticker(index)
  }

  const stickers = [
    <LocationStickerRealTimeSmall />,
    <CurrenTimeStickerSmall />,
    <HelloStickerSmall />,
    <ThankYouStickerSmall />,
    <WeatherSmall weatherInfo={weatherInfo}/>,
    <GetMeSomeCoffeeSmall />,
    <NoCryingOverMilkSmall />,
    <NotTodaySmall />,
    <CatIsOutTheBagSmall />,
    <CallItADaySmall />,
    <BetterLateThanNeverSmall />,
  ];

  const customSizing = {
    0: 1,
    1: 1,
    2: 0.7,
    3: 0.6,
    4: 1,
    5: 1,
    6: 1,
    7: 1,
    8: 1,
    9: 1,
    10: 1,
  }

  return (
    <>
      <View
        style={{
          zIndex: 0,
          position: 'absolute',
          flex: 1,
          width: '100%',
          height: '100%',
          display:'flex'
        }}>
{/*         {stickersRequireSaving} */}
     {/*    {imageStickers} */}
      </View>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => closeStickerModal()}>
          <FontAwesomeIcon icon={faX} size={18} color="white" />
        </TouchableOpacity>
        <View style={styles.canvas}>
          {stickers.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.stickerButton}
              onPress={() => {handleSelect(index)}}>
              <Canvas style={styles.stickerCanvas}>
                <Group transform={[{translateY: 30}, {translateX: 10}, {scaleX: customSizing[index]}, {scaleY: customSizing[index]}]}>
                  {item}
                </Group>
              </Canvas>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
    height: '100%',
    position: 'absolute',
    zIndex: 7,
    backgroundColor: 'rgba(20,20,20,0.7)',
  },
  closeButton: {
    top: 50,
    left: 20,
    width: "10%",
    height: "5%",
  },
  canvas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 10,
    width: '90%',
    top: 60,
    left: 20,
    bottom: 60,
    height: '80%',
  },
  stickerCanvas: {
    width: '100%',
    height: '100%',
  },
  stickerButton: {
    alignItems: 'center', 
    justifyContent: 'center', 
    width: '48%',
    height: '20%',
    marginHorizontal: 2,
    marginBottom: 10,
  },
});

export default StickerModal;
