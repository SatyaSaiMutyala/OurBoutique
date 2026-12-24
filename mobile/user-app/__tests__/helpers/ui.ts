import { fireEvent, screen } from '@testing-library/react-native';
import { settle } from './renderApp';

type Matcher = string | RegExp;

/** Presses the last (top-most screen) element matching an accessibility label, else a text. */
export async function tap(matcher: Matcher, wait = 1500) {
  const byLabel = screen.queryAllByLabelText(matcher);
  const nodes = byLabel.length ? byLabel : screen.getAllByText(matcher);
  await fireEvent.press(nodes[nodes.length - 1]);
  await settle(wait);
}

/** Types into the last input with this label. */
export async function type(label: Matcher, text: string) {
  await fireEvent.changeText(screen.getAllByLabelText(label).pop()!, text);
}

export const seen = (matcher: Matcher) => expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
export const unseen = (matcher: Matcher) => expect(screen.queryAllByText(matcher)).toHaveLength(0);
export const labelled = (matcher: Matcher) => expect(screen.getAllByLabelText(matcher).length).toBeGreaterThan(0);

/** Presses a role="tab" control (boutique page tabs). */
export async function tapTab(name: string) {
  await fireEvent.press(screen.getAllByRole('tab', { name }).pop()!);
  await settle();
}
