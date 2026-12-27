// @ts-nocheck
import { runOnJS, useSharedValue } from 'react-native-reanimated';

export const StickerTransform = () => {

  //tranformX, transformY, ROtate, Scale
  const newTransform = useSharedValue([]);

  const updateTransform = (index, updatedTransform) => {
    const updatedTransforms = [...newTransform.value];
    if (index < updatedTransforms.length) {
      updatedTransforms[index] = updatedTransform;
    } else {
      updatedTransforms.push(updatedTransform);
    }
    newTransform.value = updatedTransforms;
  };
  
  const deleteTransform = (index) => {
    const updatedTransforms = [...newTransform.value];
      updatedTransforms.splice(index, 1);
      newTransform.value = updatedTransforms;
  };

  return { newTransform, updateTransform, deleteTransform};
};
