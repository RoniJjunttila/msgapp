// @ts-nocheck
import React, {useEffect, useRef, useState, useContext} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  Keyboard,
} from 'react-native';
import {FontAwesomeIcon} from '@fortawesome/react-native-fontawesome';
import {faCamera, faCameraAlt, faPaperPlane, faPlus, faX} from '@fortawesome/free-solid-svg-icons';
import { themeColors } from './styles/ThemeColorSelector';
import { AppContext } from '../AppContext';
import { launchImageLibrary } from 'react-native-image-picker';
import { address, socket } from '../App';
import RNFS from 'react-native-fs';
import { Buffer } from 'buffer';
import uuid from 'react-native-uuid';

const MessageForm = ({
  onSendMessage,
  id,
  screenshot,
  openCamera,
  onInputFocus,
  onInputHide,
  messsageAction,
  onReplyMessage,
  onEditMessage,
  onPostReplyMessage,
  onSendImages,
  userName,
  getUserIdToken,
  showActionTextContainer,
  changeActionTextContainerVisibility
}) => {
  const [message, setMessage] = useState('');
  const [inputHeight, setInputHeight] = useState(40);
  const [inputBottom, setInputBottom] = useState(0);
  const [bMediaButtonOpen, setBmediaButtonOpen] = useState(false);
  const textInputRef = useRef(null);
  const { theme } = useContext(AppContext);
  const textColor = [{color: themeColors[theme]?.replyTextColor}, styles.replyContainerText];

  useEffect(() => {
    Keyboard.addListener('keyboardDidHide', () => {
      if(textInputRef.current) {
        textInputRef.current.blur();
      }
    }) 
  }, [])

  useEffect(() => {
  /*   console.log("esssageAction.action ", messsageAction.action) 
    console.log("messsageAction.message ", messsageAction.message) 
    console.log("messsageAction ", messsageAction)  */
    const action = messsageAction.action;
    if(action === 'exit') {
      return;
    }
    changeActionTextContainerVisibility(true);
    if(action === 'postReply') {
      return;
    }
    if(action === 'edit') {
      console.log(messsageAction.message?.text)
      setMessage(messsageAction.message?.text)
      console.log(messsageAction) 
    }
  },[messsageAction])

  const handleSendMessage = () => {
    if (message.trim() !== '' || screenshot) {
      const messageObject = {
        _id: id,
        bMediaExist: '',
        timestamp: new Date(),
        text: message,
        bReply: false,
        media: screenshot,
      };
      
      onSendMessage(messageObject);
      setMessage('');
      setInputBottom(0);
      setInputHeight(40);
      changeActionTextContainerVisibility(false);
    }
  };

  const handleEditMessage = () => {
    if (message.trim() !== '' || screenshot) {
      console.log(messsageAction.message)
       const messageObject = {
        _id: messsageAction.message['_id'],
        bMediaExist: false,
        user: messsageAction.message.user,
        timestamp: messsageAction.message.timestamp,
        text: message,
        bReply: false,
        media: '',
      };
      onEditMessage(messageObject);
      setMessage('');
      setInputBottom(0);
      setInputHeight(40);  
      changeActionTextContainerVisibility(false);
    }
  };

  const handleReplyMessage = () => {
    //messsageAction.message => tää on post
    if (message.trim() !== '') {
      const messageObject = {
        _id: messsageAction.message['_id'],
        bMediaExists: false,
        user: messsageAction.message.user,
        timestamp: new Date(),
        text: message,
        bReply: true,
        replyMessageId: messsageAction.message['_id'],
        media: '',
      };
      onReplyMessage(messageObject);
      setMessage('');
      setInputBottom(0);
      setInputHeight(40);
      changeActionTextContainerVisibility(false);
    }
  };

  const handlePostReplyMessage = () => {
    if (message.trim() !== '') {
      const messageObject = {
        _id: '', //set temp before sending...
        bMediaExists: false,
        user: '', //set before send to server
        timestamp: new Date(),
        text: message,
        bReply: true,
        replyMessageId: 'postReply/', 
        media: '',
        post: messsageAction.message._id,
      };
      onPostReplyMessage(messageObject);
      setMessage('');
      setInputBottom(0);
      setInputHeight(40);
      changeActionTextContainerVisibility(false);
    }
  };

  const onOpenCamera = () => {
    openCamera();
  }

  const updateMessageText = (text) => {
    if (text.length <= 1500) {
      setMessage(text);
    } else {
      setMessage(text.slice(0, 1500)); 
    }
  };

  const uploadImage = async (type, bytes, contentType, output) => {
    try {
      const { success, token } = await getUserIdToken();
      if (!success) return;

      console.log("asdasdasd ", token)

      let extension, binaryBuffer;
      switch (type) {
        case 'image':
          extension = 'jpg';
          binaryBuffer = bytes;
          break;
        case 'video':
          extension = 'mp4';
          const fileBuffer = await RNFS.readFile(output, 'base64');
          binaryBuffer = Buffer.from(fileBuffer, 'base64');
          break;
        default:
          console.log('Unsupported file type');
          return;
      }

      const key = `${Date.now()}-${uuid.v4()}.${extension}`;
      
      const response = await fetch(`${address}generate-signed-url`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key,
          contentType,
          userName,
          userToken: token
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get signed URL');
      }

      const data = await response.json();
      const {url} = data;

      const uploadResponse = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': contentType,
        },
        body: binaryBuffer,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload media');
      }

      console.log('Media uploaded successfully');
      return key;
    } catch (error) {
      console.log('Failed to upload media: ' + error);
    }
  };

  const convertToBytes = async (uri) => {
    try {
      const base64Data = await RNFS.readFile(uri, 'base64');
      return Buffer.from(base64Data, 'base64');
    } catch (error) {
      console.log('Error converting file to bytes:', error);
    }
  };

  const handleGetImageFromGallery = () => {
    const options = {
      mediaType: 'mixed',
      selectionLimit: 5,
    };
  
    launchImageLibrary(options, async (response) => {
      setBmediaButtonOpen(false);
      try {
        if (response.didCancel) {
          console.log('User cancelled gallery selection');
        } else if (response.errorCode) {
          console.error('Gallery error: ', response.errorMessage);
          Alert.alert('Error', response.errorMessage);
        } else {
          const selectedImages = response.assets;
          for (const image of selectedImages) {
            let key;
            if (image.type === 'image/png' || image.type === 'image/jpeg') {
              const photoAsBytes = await convertToBytes(image.uri); 
              key = await uploadImage('image', photoAsBytes, 'image/jpeg'); 
            } else if (image.type === 'video/mp4') {
              key = await uploadImage('video', '', 'video/mp4', image.uri);
            } else {
              console.log('Unsupported media type: ', image.type);
              continue; 
            }
            console.log("key is" ,key );
            /* pitäs joko saaha tuo url missä ikinä toi logataan ja ehkä socket.on message kohassa tai sit pitäs pystyä jotenkin lukemaan :://file suoraan */

            if(key) {
              const messageObject = {
                _id: socket.id,
                user: null,
                timestamp: new Date(),
                text: '',
                media: key,
              };
              onSendImages(messageObject, image.uri); 
            }
          }
    
          setMessage('');
          setInputBottom(0);
          setInputHeight(40);
          changeActionTextContainerVisibility(false);
        }
      } catch (error) {
        console.error('Error processing images: ', error);
      }
    });
  };
  
  useEffect(() => {
    setMessage('');
    if(messsageAction.action === 'postReply') return;
    changeActionTextContainerVisibility(false);
  }, [])

  const cancelEditOrReply = () => {
    changeActionTextContainerVisibility(false);
    setMessage('');
    setInputBottom(0);
    setInputHeight(40);
  }

  return (
    <>
      {showActionTextContainer && messsageAction.action === 'reply' && (
        <View
          style={[
            styles.replyContainer,
            {bottom: inputHeight + 10, height: inputHeight + 10, flexDirection: "row"},
          ]}>
          <View style={styles.replyTextContainer}>
            <Text style={textColor}>
              Replying to {messsageAction.message?.user}
            </Text>
            <Text
              style={[
                {color: themeColors[theme]?.replyTextColor, left: 10},
                styles.replyContainerText,
              ]}>
              {messsageAction.message?.bMediaExists ? "NVM" : messsageAction.message?.text?.length > 50
                ? messsageAction.message?.text.substring(0, 50) + '...'
                : messsageAction.message?.text}
            </Text>
          </View>
          <TouchableOpacity onPress={cancelEditOrReply} style={{padding: 15, right: 0, bottom: 10, position: "absolute"}}>
            <FontAwesomeIcon icon={faX} size={18} color='white'/>
          </TouchableOpacity>
        </View>
      )}
      {showActionTextContainer && messsageAction.action === 'edit' && (
        <View
          style={[
            styles.replyContainer,
            {bottom: inputHeight + 10, height: inputHeight + 10, flexDirection: "row"},
          ]}>
          <View style={styles.replyTextContainer}>
            <Text style={textColor}>Editing message</Text>
            <Text
              style={[
                {color: themeColors[theme]?.replyTextColor, left: 10},
                styles.replyContainerText,
              ]}>
              {messsageAction.message?.text?.length > 50
                ? messsageAction.message?.text.substring(0, 50) + '...'
                : messsageAction.message?.text}
            </Text>
          </View>
          <TouchableOpacity onPress={cancelEditOrReply} style={{padding: 15, right: 30, bottom: 10}}>
            <FontAwesomeIcon icon={faX} size={18} color='white'/>
          </TouchableOpacity>
        </View>
      )}
      {showActionTextContainer && messsageAction.action === 'postReply' && (
        <View
          style={[
            styles.replyContainer,
            {bottom: inputHeight + 10, height: inputHeight + 10, flexDirection: "row"},
          ]}>
          <View style={styles.replyTextContainer}>
            <Text style={textColor}>Reply to post</Text>
            <Text
              style={[
                {color: themeColors[theme]?.replyTextColor, left: 10},
                styles.replyContainerText,
              ]}>
              {messsageAction.message?.text?.length === 0 ? 'Image' : messsageAction.message?.text?.length > 50
                ? messsageAction.message?.text.substring(0, 50) + '...'
                : messsageAction.message?.text}
            </Text>
          </View>
          <TouchableOpacity onPress={cancelEditOrReply} style={{padding: 15, right: 30, bottom: 10}}>
            <FontAwesomeIcon icon={faX} size={18} color='white'/>
          </TouchableOpacity>
        </View>
      )}
      <View style={styles.inputContainer}>
        <TouchableOpacity onPress={() => setBmediaButtonOpen(b => !b)}>
          {bMediaButtonOpen ? 
           <View style={styles.circle}> 
              <FontAwesomeIcon icon={faX} size={16} color='white'/>
            </View>
          : 
            <View style={styles.circle} />
          }
        </TouchableOpacity>
        {bMediaButtonOpen && (
          <>
            <TouchableOpacity style={styles.sendButton} onPress={onOpenCamera}>
              <Text style={styles.sendButtonText}>
                <FontAwesomeIcon icon={faCamera} size={16} />
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleGetImageFromGallery}>
              <Text style={styles.sendButtonText}>
                <FontAwesomeIcon icon={faPlus} size={16} />
              </Text>
            </TouchableOpacity>
          </>
        )}
        <TextInput
          value={message}
          onChangeText={updateMessageText}
          placeholder="Type a message..."
          ref={textInputRef}
          style={[
            styles.roundedInput,
            {bottom: inputBottom},
            {height: inputHeight},
          ]}
          onFocus={() => onInputFocus()}
          onBlur={() => onInputHide()}
          placeholderTextColor="black"
          multiline={true}
          onContentSizeChange={event => {
            const newHeight = Math.min(
              Math.max(40, event.nativeEvent.contentSize.height),
              80,
            );

            setInputBottom(prev => {
              const heightDifference = newHeight - inputHeight;
              return prev + heightDifference * 0.55;
            });

            setInputHeight(newHeight);
          }}
        />
        {showActionTextContainer && messsageAction.action === 'reply' ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleReplyMessage}>
            <Text style={styles.sendButtonText}>
              <FontAwesomeIcon icon={faPaperPlane} size={16} />
            </Text>
          </TouchableOpacity>
        ) : showActionTextContainer && messsageAction.action === 'edit' ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleEditMessage}>
            <Text style={styles.sendButtonText}>
              <FontAwesomeIcon icon={faPaperPlane} size={16} />
            </Text>
          </TouchableOpacity>
        ) : showActionTextContainer && messsageAction.action === 'postReply' ? (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handlePostReplyMessage}>
            <Text style={styles.sendButtonText}>
              <FontAwesomeIcon icon={faPaperPlane} size={16} />
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendMessage}>
            <Text style={styles.sendButtonText}>
              <FontAwesomeIcon icon={faPaperPlane} size={16} />
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {/*   <View style={styles.formContainer} /> estää kursorilla liikkumisen*/}
    </>
  );
};

/* bottomia 10 joka uus rivi */
/* height 40 -> 60 -> 80 */

const styles = StyleSheet.create({
  formContainer: {
    width: Dimensions.get('window').width, 
    height: 55,
    position: 'absolute',
    zIndex: 0,
    bottom: 0,
    elevation: 0.5,
    shadowColor: "black",
    shadowOffset: { width: 0, height: -2 },  
    shadowOpacity: 1,
    shadowRadius: 2,  
    /* backgroundColor: "rgba(35, 35, 35, 1)" */
    backgroundColor: "black"
  },
  inputContainer: {
    position: 'absolute',
    zIndex: 2,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
/*     borderLeftWidth: ,
    borderRightWidt: 1, */
   /*  borderColor: 'rgba(258,128,132,1)', */ 
    backgroundColor: 'transparent', 
    /* borderRadius: 30, */
    height: 50,
    width: Dimensions.get('window').width /* * 0.95 */, 
    marginHorizontal: Dimensions.get('window').width * 0.025,
  },
  replyContainer: {
    position: 'absolute',
    bottom: 0,
    flexDirection: "column",
    zIndex: 3,
  //  zIndex: 2,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: Dimensions.get('window').width * 0.85, 
    marginHorizontal: Dimensions.get('window').width * 0.025,
    paddingVertical: 10,
  },
  replyTextContainer: {
    width: "100%",
    height: "100%",
    justifyContent: "flex-end"
  },
  replyContainerText: {
    textAlign: "left",
  },
  roundedInput: {
    flex: 1,
    /* backgroundColor: 'rgba(258,128,132,1)',  */
    backgroundColor: 'white',  
    height: 40,
    paddingTop: 5,
    paddingBottom: 5,
    borderRadius: 25,
    paddingLeft: 15, 
    fontSize: 16,
    color: "black",
    paddingRight: 15,
  },
  circle: {
    width: 35,    
    height: 35,   
    borderRadius: 30,   
    borderWidth: 3,
    borderColor: 'rgba(258,128,132,1)',
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
  },
  sendButton: {
/*     backgroundColor: '#4caf50', */
    backgroundColor: 'rgba(258,128,132,1)',
    height: 40,
    borderRadius: 25,
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginLeft: 5,
    marginRight: 5,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  FontAwesomeIcon: {
    color: '#fff', 
    color: 'rgba(258,128,132,1)', 
    padding: 20,
    margin: 5,
  },
});

export default MessageForm;
