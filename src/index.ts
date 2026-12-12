export function smile(value?: unknown) {
  return (value as string) + " :)";
}
export default smile;
export {
  express,
  feedback,
  type Options,
  type Stop,
  type Gesture,
  type Mood,
} from "./motion";
export * from "./scene";
