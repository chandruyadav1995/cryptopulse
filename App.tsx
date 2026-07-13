import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';

import { store } from './src/app/store';
import { AppPreferencesProvider } from './src/context/AppPreferencesContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <Provider store={store}>
      <AppPreferencesProvider>
        <RootNavigator />
        <StatusBar style="light" />
      </AppPreferencesProvider>
    </Provider>
  );
}

