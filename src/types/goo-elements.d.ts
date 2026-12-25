import type * as React from 'react';

type GooProps = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pill-avatars': GooProps;
      'pill-counter': GooProps;
      'pill-daterange': GooProps;
      'pill-hovercard': GooProps;
      'pill-pagination': GooProps;
      'pill-stepper': GooProps;
      'pill-swiperow': GooProps;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'pill-avatars': GooProps;
      'pill-counter': GooProps;
      'pill-daterange': GooProps;
      'pill-hovercard': GooProps;
      'pill-pagination': GooProps;
      'pill-stepper': GooProps;
      'pill-swiperow': GooProps;
    }
  }
}
