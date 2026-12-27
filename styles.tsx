// @ts-nocheck
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    BottomContainer: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: 'center',
    },
    yottaText: {
      marginBottom: 10,
      fontSize: 16,
      fontWeight: '700',
      alignSelf: 'center',
      position: 'absolute', 
      marginHorizontal: "auto",
      color: '#222'
    },
    errorText: {
      marginTop: 10,
      fontSize: 16,
      fontWeight: '500',
      alignSelf: 'center',
      position: 'absolute', 
      left: '50%',
    },
    backButton: {
      padding: 15,
      position: 'absolute',
      left: 0,
    },
    menuButton: {
      padding: 15,
      position: 'absolute',
      right: 10, 
    },
    headerContainer: {
      position: 'absolute',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 15,
      paddingTop: 40,
      width: '100%',
      top: 0,
      paddingBottom: 10,
      borderBottomWidth: 1,
    },
    errorContainer: {
      position: 'absolute',
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 15,
      marginTop: 50,
      paddingTop: 10,
      width: '100%',
      top: 0,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderTopWidth: 1,
    },
    BottomButtons: {
      flexDirection: 'row',
      justifyContent: 'space-around', 
      alignItems: 'center',
      width: "70%",
      height: 70,
      padding: 23,
      left: "15%",
      right: "15%",
      bottom: 0,
      position: 'absolute',
    },
    bar: {
      width: '100%',
      height: 10,
      backgroundColor: 'black',
      position: 'absolute',
      bottom: 0,
    },
    concave: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: 300,
      height: 50,
      padding: 23,
      borderTopLeftRadius: 190,
      borderTopRightRadius: 190,
      backgroundColor: 'black',
      position: 'relative',
      bottom: 0,
    },
    concaveCutPartLeft: {
      width: 30,
      height: 70,
      padding: 23,
      left: 25.5,
      borderRadius: 30,
  
      position: 'absolute',
      bottom: 10,
    },
    concaveCutPartRight: {
      width: 30,
      height: 70,
      padding: 23,
      right: 25.5,
      borderRadius: 30,
      backgroundColor: 'rgba(40,40,40,1)',
      position: 'absolute',
      bottom: 10,
    },
    bumpText: {
      color: 'white',
    },
    iconOuterContainer: { 
      flexDirection: "column", 
      alignItems: "center",
      borderWidth: 1,
      borderColor: "rgba(260,134,138,1)",
      /* "rgba(128,182,254,1)" blue */
      backgroundColor: "rgba(254,128,132,1)",
      elevation: 2,
      borderRadius: 12,
      width: 50,
      height: 50
    },
    iconInnerContainer: {
      flexDirection: 'row', 
      position: 'relative',
      top: 15
    }, 
    iconShadow: {
      position: 'absolute', 
      top: 0, 
      left: 0, 
      zIndex: 1
    },
    iconText: {
      fontSize: 10,
      color: "white",
      top: 15
    },
    subMenu: {
      position: 'absolute',
      zIndex: 5,
      top: 51,
      right: 11,
      borderLeftWidth: 0.7,
      borderBottomWidth: 0.7,
      borderBottomLeftRadius: 5,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    menuItem: {
      width: 150,
      paddingVertical: 20,
      borderBottomWidth: 0.5,
      /* borderBottomColor: '#eee', */
      justifyContent: 'center',
      textAlign: 'start',
      marginLeft: 10,
    },
    menuItemTextLight: { 
      color: "black"
    },
    menuItemTextDark: { 
      color: "white"
    },
    animatedView: {
      width: '100%',
      height: "100%",
    },
  
    actionMenuContainer: {
      flex: 1,                       
    },
    actionMenu: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: 'black',
      paddingHorizontal: 15,
      paddingVertical: 10,
    },
    cancelButton: {    
      padding: 15,
      position: 'absolute',
      left: 10,
    },
    deleteButton: {
      padding: 15,
      position: 'absolute',
      right: 10, 
    },
    userContainer: {
      padding: 10,
      flexGrow: 1,
      justifyContent: 'space-between',
    },
    usersInServerStyle: {
     /*  backgroundColor: 'rgba(255, 99, 71, 1)',  */
      borderRadius: 10,
      padding: 10,
      width: '95%',
      alignSelf: 'center',
    },
    userText: {
      fontSize: 18,
      paddingVertical: 15,
      left: 10,
      textAlign: 'left',
      color: "black"
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: 'black',
      width: "100%",
      color: "black"
    },
    spacer: {
      height: 150
    },
    memberItemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 5,
      borderBottomWidth: 0.7,
      borderColor: "rgba(258,128,132,1)" 
    },
    serverIcon: {
      marginRight: 10,
    },
    managementButton: {
      alignSelf: 'center',
      backgroundColor: 'blue',
      padding: 10,
      borderRadius: 5,
      marginTop: 20,
    },
    buttonText: {
      color: 'white',
      fontSize: 16,
    },
    headerText: {
      fontSize: 14,
      fontWeight: 'bold',
      width: 170,
      left: 10,
      color: '#000', /*#000  */
      marginTop: 10,
    },

    managementButton: {
      color: "white",
      flexDirection: "row",
      alignItems: "center"
    },
    buttonText: {
      color: "black",
      fontSize: 14, 
    },
    managementButtonContainer: {
      justifyContent: "flex-start",
      backgroundColor: "rgba(255, 128, 132, 1)",
     // backgroundColor: 'rgba(128,182,254,1)',
      elevation: 5,
      borderWidth: 1,
      borderColor: "rgba(258,128,132,1)",
      padding: 10,
      alignItems: 'flex-start',
      borderRadius: 10,
      width: 250,
      height: 42,
    },
/*     iconContainer: {
      width: 60,     
      height: 60,
      position: 'relative', 
    },
    icon: {
      position: 'absolute',
    },
    iconOverlay: {
      top: 1, 
      left: 1,
    }, */
  });

  export default styles;