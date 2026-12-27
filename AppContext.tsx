// @ts-nocheck
import React, { createContext, useState } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [darkModeOn, setDarkModeOn] = useState(false);
  const [theme, setTheme] = useState('Light');
//value={{ darkModeOn, setDarkModeOn }}
  return (
    <AppContext.Provider value={{ theme, setTheme }}>
      {children}
    </AppContext.Provider>
  );
};
