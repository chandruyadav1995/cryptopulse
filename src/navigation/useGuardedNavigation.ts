import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo } from 'react';

import type { RootStackParamList } from './types';

const REPEAT_PUSH_LOCK_MS = 750;

// Module-scope, not component state: the whole point of this guard is that it
// survives across every button/row instance and every remount. A useRef/useState
// flag scoped to one component only stops double-taps on that one component; a
// user can still fire the freeze by tapping two different entry points (a list
// row and a header CTA) that both target the same screen within the same tick.
let lastPushTarget: string | null = null;
let lastPushAt = 0;

function isDuplicatePush(target: string): boolean {
  const now = Date.now();
  const isDuplicate = target === lastPushTarget && now - lastPushAt < REPEAT_PUSH_LOCK_MS;
  lastPushTarget = target;
  lastPushAt = now;
  return isDuplicate;
}

/**
 * Drop-in replacement for `useNavigation()` that neutralizes rapid duplicate
 * pushes to the same route, wherever they originate from in the app.
 */
export function useGuardedNavigation() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return useMemo(
    () => ({
      ...navigation,
      navigate: <RouteName extends keyof RootStackParamList>(
        name: RouteName,
        ...rest: RootStackParamList[RouteName] extends undefined ? [] : [RootStackParamList[RouteName]]
      ) => {
        if (isDuplicatePush(name as string)) return;
        (navigation.navigate as (...args: unknown[]) => void)(name, ...rest);
      },
      push: <RouteName extends keyof RootStackParamList>(
        name: RouteName,
        ...rest: RootStackParamList[RouteName] extends undefined ? [] : [RootStackParamList[RouteName]]
      ) => {
        if (isDuplicatePush(name as string)) return;
        (navigation.push as (...args: unknown[]) => void)(name, ...rest);
      },
    }),
    [navigation]
  );
}
