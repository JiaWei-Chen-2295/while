import React, { createContext, useContext } from 'react';

export type TabBarVisibilityContextValue = {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
};

export const TabBarVisibilityContext = createContext<TabBarVisibilityContextValue>({ hidden: false, setHidden: () => {} });

export const useTabBarVisibility = () => useContext(TabBarVisibilityContext);


