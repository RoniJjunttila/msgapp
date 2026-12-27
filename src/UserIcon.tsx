// @ts-nocheck
import React, {useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themeColors } from './styles/ThemeColorSelector';
import { AppContext } from '../AppContext';

export default function UserIcon({ username, serverId, isDm, bUpdateRenderOnServerImageChangeOrRefUpdate}) {
    const [profilePicture, setProfilePicture] = useState(null); 
    const [profileColor, setProfileColor] = useState('rgb(254,128,132)'); 
    const { theme } = useContext(AppContext);
    const squareBorderStyle = [{ backgroundColor: themeColors[theme]?.borderColor }, styles.squareBorder];

    useEffect(() => {
        const fetchProfilePicture = async () => {
            try {
                const storedProfilePicture = await AsyncStorage.getItem(`profilePicture/${username}`);
                const profilePictureExists = storedProfilePicture !== null && storedProfilePicture.trim() !== '' ? true : false;
                if (profilePictureExists) {
                    setProfilePicture(storedProfilePicture);
                } else {
                    const storedProfileColor = await AsyncStorage.getItem(`profileColor/${username}`);
                    if (storedProfileColor) {
                        setProfileColor(storedProfileColor);
                    }
                }
            } catch (error) {
                console.error("Failed to load profile picture from storage", error);
            }
        };

        const fetchServerImage = async () => {
            try {
                const storedServerPicture = await AsyncStorage.getItem(`serverImage/${serverId}`);
                const serverPictureExists = storedServerPicture !== null && storedServerPicture.trim() !== '' ? true : false;
                if (serverPictureExists) {
                    setProfilePicture(storedServerPicture);
                } else {
                    const storedServerColor = await AsyncStorage.getItem(`serverColor/${serverId}`);
                    const serverColorExists = storedServerColor !== null && storedServerColor.trim() !== '' ? true : false;
                    if (serverColorExists) {
                        setProfileColor(storedServerColor);
                    } else {
                        if (profileColor === 'rgb(254,128,132)') {
                            const newColor = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)}, ${Math.floor(Math.random() * 256)})`;
                            setProfileColor(newColor);
                            await AsyncStorage.setItem(`serverColor/${serverId}`, newColor);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load server image from storage", error);
            }
        };

        if (profileColor === 'rgb(254,128,132)') { // prevent unnecessary fetch
            if (!isDm) {
                fetchServerImage();
            } else {
                fetchProfilePicture();
            }
        }
    }, [profileColor, isDm, serverId, username, bUpdateRenderOnServerImageChangeOrRefUpdate]);

    const savedStyle = useMemo(() => ({ backgroundColor: profileColor }), [profileColor]);

    return (
        <View style={squareBorderStyle}>
            <View style={[styles.square, savedStyle]}>
                {profilePicture ? (
                    <FastImage
                        source={{ uri: profilePicture, priority: FastImage.priority.high,
                        cache: FastImage.cacheControl.immutable}}
                        style={styles.image}
                        resizeMode={FastImage.resizeMode.cover}
                        onError={() => setProfilePicture(null)} 
                    />
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    squareBorder: {
        width: 45,
        height: 45,
        borderRadius: 10,
        overflow: 'hidden',
        justifyContent: "center",
        alignItems: "center",
        left: 5,
    },
    square: {
        width: 42,
        height: 42,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: 'black',
    },
    image: {
        width: "100%",
        height: "100%",
    }
});
