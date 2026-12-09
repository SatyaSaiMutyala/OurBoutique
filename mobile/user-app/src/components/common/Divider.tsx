import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../../theme';

export function Divider({ style, color = colors.border }: { style?: StyleProp<ViewStyle>; color?: string }) {
  return <View style={[styles.line, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  line: { height: 1, alignSelf: 'stretch' },
});
