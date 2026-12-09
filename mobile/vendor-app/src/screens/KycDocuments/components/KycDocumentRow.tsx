import { View } from 'react-native';
import { colors, createStyles } from '../../../theme';
import { AppText, Icon, PressableScale } from '../../../components/common';
import { Spin } from '../../../components/animations';
import { StatusPill } from '../../../components/onboarding';
import type { KycDocument } from '../../../data/onboarding';
import { KycThumbnail } from './KycThumbnail';

export type KycDocumentRowProps = { doc: KycDocument; divider?: boolean; onUpload: () => void };

/** Document row: thumbnail · title/hint · Verified pill / "Uploading 68%" / Upload button. */
export function KycDocumentRow({ doc, divider, onUpload }: KycDocumentRowProps) {
  const styles = useStyles();
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <KycThumbnail kind={doc.thumbnail} image={doc.image} label={doc.title} />
      <View style={styles.text}>
        <AppText size={15} weight="bold">
          {doc.title}
        </AppText>
        <AppText size={12} color="textMuted">
          {doc.subtitle}
        </AppText>
      </View>
      {doc.status === 'verified' ? (
        <StatusPill label="Verified" />
      ) : doc.status === 'uploading' ? (
        <View
          style={styles.uploading}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${doc.title} uploading`}
          accessibilityValue={{ min: 0, max: 100, now: doc.progress ?? 0 }}
        >
          <Spin>
            <Icon name="loader" size={14} color="accent" strokeWidth={3} />
          </Spin>
          <AppText size={12} weight="bold" color="accent">{`Uploading ${doc.progress ?? 0}%`}</AppText>
        </View>
      ) : (
        <PressableScale onPress={onUpload} accessibilityLabel={`Upload ${doc.title}`} style={styles.upload}>
          <AppText size={13} weight="bold" color="accentDark">
            Upload
          </AppText>
        </PressableScale>
      )}
    </View>
  );
}

const useStyles = createStyles(({ s }) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(14),
    paddingVertical: s(14),
    paddingHorizontal: s(16),
    backgroundColor: colors.surface,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1 },
  uploading: { flexDirection: 'row', alignItems: 'center', gap: s(6) },
  upload: { paddingVertical: s(7), paddingHorizontal: s(14), borderRadius: s(8), backgroundColor: colors.tintPink },
}));
