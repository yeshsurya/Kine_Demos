export interface DemoDefinition {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  mount: (container: HTMLElement) => () => void;
}
