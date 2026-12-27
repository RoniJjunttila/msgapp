// @ts-nocheck
import React, {useEffect, useState, useMemo} from 'react';
import {
  DeviceEventEmitter,
  NativeModules,
  Button,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Alert,
} from 'react-native';
import { Glassmorphism } from './components/Glassmorphism';
import { socket } from '../App';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';
import { Dropdown } from 'react-native-element-dropdown';
import AntDesign from '@expo/vector-icons/AntDesign';

const currentYear = new Date().getFullYear();

const days  = Array.from({ length: 31 }, (_, i) => {
  const d = String(i + 1).padStart(2, '0');
  return { label: d, value: d };
});

const months  = Array.from({ length: 12 }, (_, i) => {
  const m = String(i + 1).padStart(2, '0');
  return { label: m, value: m };
});

const years  = Array.from({ length: 75 }, (_, i) => {
  const y = (currentYear - 12 - i).toString();
  return { label: y, value: y };
}); 

const FirstTimePrompt = ({onCreateButtonPressed, bSignInLoading, bSignUpLoading, changeSignInLoading, bAlreadySignedIn}) => {

  const [userSignIn, setUserSignIn] = useState(true);
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('');
  const [password, setPassword] = useState('passu123');
  const [confirmPassword, setConfirmPassword] = useState('passu123');
  const [showNextPage, setShowNextPage] = useState(true);
  const [signUpPageNumber, setSignUpPageNumber] = useState(0);
  const [usernameTaken, setUsernameTaken] = useState(false);
  
  const isValidBirthday = (birthday) => {
    const datePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/;
   // const datePattern = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/;
    const match = birthday.trim().match(datePattern);
    if (!match) {
      return false; 
    }

    if(parseInt(match[1]) > 31) {
      return false;
    }

    if(parseInt(match[2]) > 12) {
      return false;
    }
    
    return true;
  };

  const isValidUsername = (username) => {
    const usernameRegex = /^[\p{L}0-9]+$/u;
    console.log("usernameRegex ", username)
    console.log("usernameRegex ", usernameRegex.test(username))
    return usernameRegex.test(username);
  }

  const isValidEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }
  
  const isAgeBetween18And100 = (birthday) => {
    const [day, month, year] = birthday.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day); 
  
    const today = new Date();
  
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();
  
    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      age--;
    }

    return age >= 18 && age <= 100;
  };

  useEffect(() => {
    console.log("does this happen")
    if(bAlreadySignedIn) {
      Alert.alert('', 'User is already signed in. Sign out from another device. If you do not recognize this sign-in, change your password.', [
        {text: 'OK', onPress: () => changeSignInLoading(false)},
      ]);
    };
  }, [bAlreadySignedIn])

  const handleSignUpNextPageProcess = () => {
    switch (signUpPageNumber) {
      case 0:
        if (firstname.trim() === '') {
          Alert.alert('', 'First name is empty', [
            {text: 'OK', onPress: () => console.log('OK Pressed')},
          ]);
          return;
        }
        if (lastname.trim() === '') {
          Alert.alert('', 'Last name is empty', [
            {text: 'OK', onPress: () => console.log('OK Pressed')},
          ]);
          return;
        }
        setSignUpPageNumber(prev => prev + 1)
        break;
      case 1:
        if (
         day === '' || month === '' || year === ''
        ) {
          Alert.alert('', day === '' ? 'Day is empty' : month === '' ? 'Month is empty' : 'Year is empty', [
            {text: 'OK', onPress: () => console.log('OK Pressed')},
          ]);
          setBirthday('');
          return;
        }
        setSignUpPageNumber(prev => prev + 1)
        break;
      case 2:
        if (username.trim() === '' || !isValidUsername(username)) {
          Alert.alert('', 'Username is empty or incorect', [
            {
              text: 'OK',
              onPress: () =>
                console.log('OK Pressed', !isValidUsername(username)),
            },
          ]);
          return;
        }
        if(usernameTaken) {
          return;
        };
        console.log("asdasdas ", usernameTaken)
        setSignUpPageNumber(prev => prev + 1)
        break;
      case 3:
        if (email.trim() === '' || !isValidEmail(email)) {
          Alert.alert('', 'Email is empty or incorect', [
            {text: 'OK', onPress: () => console.log('OK Pressed')},
          ]);
          return;
        }
        if (!(password.trim() === confirmPassword.trim())) {
          Alert.alert('', 'Passwords do not match', [
            {text: 'OK', onPress: () => console.log('OK Pressed')},
         ]);
         return;
        }
        setSignUpPageNumber(prev => prev + 1)
        break;
      case 4:
        if(true) { //user confirmed correct
          let bDay = day + month + year;
          onCreateButtonPressed(userSignIn, email, password, firstname, lastname, username, bDay);
        }
        break;
      default:
        break;
    }

/*     if(false) {
      setShowNextPage(false);
    } else {
      if(password.trim() === '') {
        Alert.alert(
          '',
          'Password is empty',
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      } 
    } */
  }

/*   const submit = () => {
     if(username.trim() === '') {
        Alert.alert(
          '',
          'Username is empty',
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      } 
      if(email.trim() === '') {
        Alert.alert(
          '',
          'Email is empty',
           mietin että pitäskö tää vaihtaa jossaki vaiheessa pelkkään puhelin numeroon. Ois helpompi sitoa eikä tulis mitään temp ongelmia tms tms 
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      } 
      if(password.trim() === '') {
        Alert.alert(
          '',
          'Password is empty',
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      } 

      if(!(password.trim() === confirmPassword.trim())) {
        Alert.alert(
          '',
          'Passwords do not match',
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      }

      if(usernameTaken) {
        Alert.alert(
          '',
          'Username is taken',
          [
            { text: 'OK', onPress: () => console.log('OK Pressed') }
          ]
        );
        return;
      }  

      onCreateButtonPressed(userSignIn, email, password, firstname, lastname, username, birthday);
  } */

  const handleSignInButtonPress = () => {
    if(userSignIn) {
      if(email.trim() === '' || !isValidEmail(email)) {
        Alert.alert(
          '',
          'Email is empty or incorect',
          [
            { text: 'OK', onPress: () => changeSignInLoading(false) }
          ]
        );
        return;
      }

      if(password.trim() === '') {
        Alert.alert(
          '',
          'Password is empty',
          [
            { text: 'OK', onPress: () => changeSignInLoading(false) }
          ]
        );
        
        return;
      } 
      onCreateButtonPressed(userSignIn, email, password);
    } 
  }

/*   const currentYear = new Date().getFullYear();

  const days = useMemo(() => {
    return Array.from({ length: 31 }, (_, i) => {
      const d = String(i + 1).padStart(2, '0');
      return { label: d, value: d };
    });
  }, []);

  const months = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const m = String(i + 1).padStart(2, '0');
      return { label: m, value: m };
    });
  }, []);

  const years = useMemo(() => {
    return Array.from({ length: 75 }, (_, i) => {
      const y = (currentYear - 12 - i).toString();
      return { label: y, value: y };
    });
  }, [currentYear]);
 */
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [focus, setFocus] = useState({ day: false, month: false, year: false });

  const renderDropdown = (label, value, setValue, data, field) => (
    <View style={styles.dropdownWrapper}>
      <Dropdown
        style={[styles.dropdown]}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        iconStyle={styles.iconStyle}
        data={data}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={!focus[field] ? `Select ${label.toLowerCase()}` : '...'}
        value={value}
        onFocus={() => setFocus(prev => ({...prev, [field]: true}))}
        onBlur={() => setFocus(prev => ({...prev, [field]: false}))}
        onChange={item => {
          setValue(item.value);
          setFocus(prev => ({...prev, [field]: false}));
        }}
        renderLeftIcon={() =>
          value ? (
            <Text style={{color: "black"}}>{value}</Text>
          ) : (
            <AntDesign style={styles.icon} name="calendar" size={20} />
          )
        }
      />
    </View>
  );

  const handleBirthdayChange = (text) => {
    let cleaned = text.replace(/\D/g, '');
    let formated = cleaned;
    let formatedForDateCheck = cleaned;
  
    if (cleaned.length > 2) {
      formated = formated.slice(0, 2) + '/' + cleaned.slice(2);
      formatedForDateCheck = formatedForDateCheck.slice(0, 2) + '-' + cleaned.slice(2);
    }
  
    if (cleaned.length > 4) {
      formated = formated.slice(0, 5) + '/' + cleaned.slice(4);
      formatedForDateCheck = formatedForDateCheck.slice(0, 5) + '-' + cleaned.slice(4);
    }
    
    setBirthday(formated);

  }

  const [debouncedUsername, setDebouncedUsername] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedUsername(username);
    }, 150); 

    return () => clearTimeout(handler); 
  }, [username]);

  useEffect(() => {
    if (debouncedUsername) {
      socket.emit("checkIfUsernameExists", debouncedUsername);
    }
  }, [debouncedUsername]);

  useEffect(() => {
    socket.on("checkIfUsernameExistsResponse", (result) => {
      setUsernameTaken(!result.success);
    });

    return () => {
      socket.off("checkIfUsernameExistsResponse"); 
    };
  }, []);

  const updateUsernameInput = (text) => {
    setUsername(text)

   /*  socket.emit("checkIfUsernameExists", text); */
    /* socket.on("checkIfUsernameExistsResponse", result => {
      console.log(result)
      if(result.success) {
        setUsernameTaken(false);
      } else {
        setUsernameTaken(true);
      }
    })  */
  } 

  const [showFirst, setShowFirst] = useState(false);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  useEffect(() => {
    setShowFirst(false);
    opacity.value = 1;
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 700 }, (finished) => {
        if (finished) {
          runOnJS(setShowFirst)(false); 
        }
      });
    }, 5000);
        return () => clearTimeout(timer);
  }, [showNextPage]);

  const signUpPageZero = () => {
    return (
      <>
        <Text style={styles.currentUsernameText}>First name</Text>
        <TextInput
          value={firstname}
          onChangeText={text => setFirstname(text)}
          style={styles.input}
          placeholder="First name"
          placeholderTextColor="gray"
          maxLength={50}
        />
        <Text style={styles.currentUsernameText}>Last name</Text>
        <TextInput
          value={lastname}
          onChangeText={text => setLastname(text)}
          style={styles.input}
          placeholder="Last name"
          placeholderTextColor="gray"
          maxLength={50}
        />
      </>
    );
  }
 
  const signUpPageOne = () => {
    return (
      <>
        <View>
          <Text style={[styles.label, {textAlign: 'center'}]}>
            Date of Birth
          </Text>
          <View style={{flexDirection: 'row'}}>
            <View>
              <Text style={{textAlign: 'center', top: 10, color: "black"}}>Day</Text>
              {renderDropdown('Day', day, setDay, days, 'day')}
            </View>
            <View>
              <Text style={{textAlign: 'center', top: 10, color: "black"}}>Month</Text>
              {renderDropdown('Month', month, setMonth, months, 'month')}
            </View>
            <View>
              <Text style={{textAlign: 'center', top: 10, color: "black"}}>Year</Text>
              {renderDropdown('Year', year, setYear, years, 'year')}
            </View>
          </View>
        </View>
      </>
    );
  }

  const signUpPageTwo = () => {
    return (
      <>
        <Text
          style={[
            styles.currentUsernameText,
            usernameTaken ? {color: 'red'} : {color: 'black'},
          ]}>
          Username {usernameTaken ? 'taken' : ''}
        </Text>
        <TextInput
          value={username}
          onChangeText={text => updateUsernameInput(text)}
          style={styles.input}
          placeholder="Username"
          placeholderTextColor="gray"
          maxLength={50}
        />
      </>
    );
  }

  const signUpPageThree = () => {
    return (
      <>
      <Text>oikeesti korvaa pelkällä puhelin numerolla ja sit confirm phone numbah</Text>
        <Text style={styles.currentUsernameText}>Email</Text>
        <TextInput
          value={email}
          onChangeText={text => setEmail(text)}
          style={styles.input}
          placeholder="email@email.com"
          placeholderTextColor="gray"
          keyboardType="email-address"
          maxLength={150}
        />
         <Text style={styles.currentUsernameText}>Password</Text>
        <TextInput
          value={password}
          onChangeText={text => setPassword(text)}
          style={styles.input}
          placeholder="enter password"
          placeholderTextColor="gray"
          secureTextEntry={true}
          maxLength={15}
        />
{/*         <TextInput
          value={confirmPassword}
          onChangeText={text => setConfirmPassword(text)}
          style={[styles.input, {marginTop: 10}]}
          placeholder="confirm password"
          placeholderTextColor="gray"
          secureTextEntry={true}
          maxLength={15}
        /> */}
      </>
    );
  }

   const signUpPageFour = () => {
    return (
      <>
        <Text style={styles.currentUsernameText}>Confirm number</Text>
        <TextInput
          value={email}
          onChangeText={text => setEmail(text)}
          style={styles.input}
          placeholder="email@email.com"
          placeholderTextColor="gray"
          keyboardType="email-address"
          maxLength={150}
        />
        <Text>joku button confirm ja jos ok kirjaudu sisään =-</Text>
      </>
    );
  }
  
  const pages = [
    signUpPageZero(), signUpPageOne(), signUpPageTwo(), signUpPageThree(), signUpPageFour()
  ]

  const signUp = () => {
    return (
      <View
        style={{
          height: Dimensions.get('screen').height,
          width: Dimensions.get('screen').width,
        }}>
        <KeyboardAvoidingView style={{flex: 1, bottom: 120}}>
          <View style={styles.currentUsernameContainer}>
            <>
              {showFirst ? (
                <Animated.Text
                  style={[styles.currentUsernameText, animatedStyle]}>
                  Hey,{'\n'}
                  we need just a few details{'\n'}
                  about you..
                </Animated.Text>
              ) : (
                <>
                  {pages[signUpPageNumber]}
                  {!socket.id ? (
                    <View
                      style={[
                        styles.createButton,
                        {backgroundColor: 'rgba(258,128,132,1)'},
                      ]}>
                      <Text style={styles.buttonText}>Sign up unavailable</Text>
                    </View>
                  ) : bSignUpLoading ? (
                    <View
                      style={[
                        styles.createButton,
                        {backgroundColor: 'rgba(258,128,132,1)'},
                      ]}>
                      <Text style={styles.buttonText}>Creating user...</Text>
                    </View>
                  ) : (
                    <View style={{flexDirection: 'row'}}>
                      {signUpPageNumber !== 0 && (
                        <TouchableOpacity
                          style={[styles.createButton, {width: 250 / 2, backgroundColor: "transparent", elevation: 0}]}
                          onPress={() =>
                            setSignUpPageNumber((prev) => prev - 1)
                          }>
                          <Text style={[styles.buttonText, {color: "black"}]}>
                            Back
                          </Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        style={[styles.createButton, signUpPageNumber !== 0 && {width: 250 / 2}]}
                        onPress={() =>
                         handleSignUpNextPageProcess()
                        }>
                        <Text style={styles.buttonText}>
                          {signUpPageNumber === 4 ? 'Sign up' : 'Next'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </>
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  }; 

  const signIn = () => {
    return (
      <View
        style={{
          height: Dimensions.get('screen').height,
          width: Dimensions.get('screen').width,
        }}>
       <KeyboardAvoidingView style={{flex: 1, bottom: 120}}>
          <View style={styles.currentUsernameContainer}>
            <Text style={styles.currentUsernameText}>Email</Text>
            <TextInput
              value={email}
              onChangeText={text => setEmail(text)}
              style={[styles.input]}
              placeholder="email@email.com"
              placeholderTextColor="gray"
              keyboardType="email-address"
              maxLength={150}
            />
            <Text style={styles.currentUsernameText}>Password</Text>
            <TextInput
              value={password}
              onChangeText={text1 => setPassword(text1)}
              style={styles.input}
              placeholder="enter password"
              placeholderTextColor="gray"
              secureTextEntry={true}
              maxLength={15}
            />
          {!socket.id ? 
            <View
                style={[styles.createButton, {backgroundColor: "rgba(258,128,132,1)"}]}>
              <Text style={styles.buttonText}>Sign in unavailable</Text>
            </View> :
            bSignInLoading ? 
              <View
                style={[styles.createButton, {backgroundColor: "rgba(258,128,132,1)"}]}>
                <Text style={styles.buttonText}>Signing in...</Text>
              </View>
              :
              <TouchableOpacity
                style={[styles.createButton]}
                onPress={() => handleSignInButtonPress()}>
                <Text style={styles.buttonText}>Sign in</Text>
              </TouchableOpacity>
            }
          </View>
        </KeyboardAvoidingView>
      </View>
    );
  }; 

  return (
    <View style={styles.container}>
{/*       {bSignInLoading && ( 
        <View style={{height: 50, width: 300, position: "absolute", zIndex: 2, backgroundColor: "rgba(258,128,132,1)", elevation: 5, justifyContent: "center", borderWidth: 0.6, borderColor: 'black', borderRadius: 16}}>
          <Text style={{textAlign: "center", color: "black", fontSize: 20}}>Signing in...</Text>
        </View>
      )} */}
      <View style={styles.viewSelector}>
        <TouchableOpacity onPress={() => [setUserSignIn(false), setEmail(''), setPassword('')]}>
          <Text style={[styles.title, userSignIn ? {color: 'grey'} : {}]}>Sign up</Text>
          {userSignIn ? "" : <View style={[styles.separator, userSignIn ? {} : {width: '40%'}]} />}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => [setUserSignIn(true), setShowNextPage(true), setEmail(''), setPassword('')]}>
          <Text style={[styles.title, userSignIn ? {} : {color: 'grey'}]}>
           Sign in
          </Text>
          {userSignIn ? <View style={[styles.separator, userSignIn ? {width: '40%'} : {}]} /> : ""}
        </TouchableOpacity>
      </View>
        {userSignIn ?  signIn() : signUp()}
  </View>
  )
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    paddingTop: 10, 
    paddingHorizontal: 15, 
  },
  container: {
    flex: 1,
    
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get("screen").height,
    width: Dimensions.get("screen").width,
    backgroundColor: 'rgba(233,253,128,1)', 
  },
  ViewContainer: {
    flex: 1,
    zIndex: 1,
    bottom: 30,
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get("screen").height,
    width: Dimensions.get("screen").width,
  },
  createButtonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: Dimensions.get("screen").height,
    width: Dimensions.get("screen").width,
    position: "absolute",
    zIndex: 5,
    bottom: "17%",
    height: "7%",
  },
  viewSelector: {
    marginBottom: 30,
    top: 100,
    zIndex: 2,
    alignItems: "center",
    justifyContent:"center",
    height: 140,
    flexDirection: 'row',
    width: Dimensions.get('window').width * 0.80
    
  },
  TextContainer: {
    alignItems: "center",
    flexDirection: 'row',
    width: Dimensions.get('window').width * 0.80
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    width: "100%",
    textAlign: "center",
    color: '#000', 
    marginRight: 50,
    marginBottom: 10,
    marginTop: 50,
  },
  separator: {
    height: 2,
    backgroundColor: '#000', 
    marginBottom: 20,
    left: "30%",
  },
  currentUsernameContainer: {
    alignItems: 'center',
    justifyContent: "center",
    flex: 1,
    flexDirection: "column"
  },
  signInContainer: {
    alignItems: 'center',
    justifyContent: "center",
    bottom: "15%",
    flex: 1,
    flexDirection: "column"
  },
  currentUsernameText: {
    fontSize: 18,
    color: '#000', 
    marginBottom: 5,
    marginTop: 15,
    width: "100%",
    textAlign: "center",
  },
  input: {
    position: 'relative',
    height: 50,
    width: 300,
    borderColor: 'gray',
    textAlign: "center",
    borderWidth: 1,
    color: "black",
    borderRadius: 25,
    backgroundColor: '#F5F5F5', 
    paddingHorizontal: 35,
    fontSize: 18,
  },
  button: {
    height: 50,
    backgroundColor: 'rgba(128,182,254,1)', 
    elevation: 5,
    shadowColor: "black",
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25, 
    marginTop: 75,
    width: 250,
  },
  createButton: {
    height: 50,
    backgroundColor: 'rgba(128,182,254,1)', 
    elevation: 5,
    top: 40,
    shadowColor: "black",
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25, 
    width: 250,
  },
  signInButton: {
    height: 50,
    backgroundColor: 'rgba(128,182,254,1)',
    elevation: 5,
    shadowColor: "black",
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25, 
    bottom: "45%",
    width: 250,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButton: {
    left: 0,
    top: 60,
    padding: 10, 
    alignItems: 'flex-start',
    width: '100%', 
  },
  usersContainer: {
    marginTop: 10,
    width: '100%',
    marginBottom: 20
  },

  singleUser: {
    flexDirection: 'row',
  },

  singleItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 5,
  },
  singleItemText: {
    flex: 1,
    marginRight: 5,
    fontSize: 18,
    color: '#000',
    marginBottom: 5,
  }, 
  scrollableContainer: {
    marginHorizontal: 50
  },
  KickButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: '#008080',
    borderRadius: 5,
    color: '#FFF',
  },
  managementButton: {
    height: 50,
    backgroundColor: '#008080', 
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25, 
    marginTop: 75,
    bottom: 50,
    width: 250,
  }, 
  inviteInput: {
    position: 'relative',
    height: 50,
    top: 20,
    width: 250,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 25, 
    backgroundColor: '#F5F5F5', 
    paddingHorizontal: 35,
    fontSize: 18,
  },
  dropdownWrapper: {
    marginBottom: 16,
    marginTop: 10, 
    padding: 5
  },
  dropdown: {
    height: 50,
    borderColor: 'gray',
    borderWidth: 0.5,
    backgroundColor: "white",
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  field: {
    width: 50,
  },
  icon: {
    marginRight: 5,
    width: 25
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  iconStyle: {
    width: 30,
    height: 30,
  },

});

export default FirstTimePrompt;
