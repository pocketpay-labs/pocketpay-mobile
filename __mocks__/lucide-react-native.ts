import React from 'react';
import { View } from 'react-native';

const cache: Record<string, React.ComponentType<any>> = {};

function createIconMock(name: string): React.ComponentType<any> {
  if (!cache[name]) {
    const MockIcon = (props: any) =>
      React.createElement(View, { testID: props?.testID ?? `icon-${name}`, ...props });
    MockIcon.displayName = name;
    cache[name] = MockIcon;
  }
  return cache[name];
}

const lucideProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === '__esModule') return true;
      if (prop === 'default') return lucideProxy;
      if (typeof prop === 'symbol') return undefined;
      return createIconMock(String(prop));
    },
  },
);

export = lucideProxy;
