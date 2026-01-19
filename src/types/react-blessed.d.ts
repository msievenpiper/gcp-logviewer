declare module 'react-blessed' {
  import { ReactElement } from 'react';

  export function render(element: ReactElement, screen: any): any;
}

declare namespace JSX {
  interface IntrinsicElements {
    element: any;
    box: any;
    text: any;
    textbox: any;
    list: any;
    listtable: any;
    form: any;
    button: any;
    input: any;
    textarea: any;
    checkbox: any;
    radioset: any;
    radiobutton: any;
    progressbar: any;
    filemanager: any;
    image: any;
    bigtext: any;
    log: any;
    table: any;
    scrollablebox: any;
    scrollabletext: any;
    message: any;
    loading: any;
    question: any;
    prompt: any;
    line: any;
  }
}
